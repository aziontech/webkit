import copy

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Mm, Pt, RGBColor

import brand as b


def rgb(h):
    return RGBColor.from_string(h)


# ---------- low level helpers ----------

def set_font(target, name, pt=None, color=None, bold=None, caps=None, spacing=None):
    f = target.font
    f.name = name
    rpr = target.element.get_or_add_rPr()
    fonts = rpr.find(qn("w:rFonts"))
    if fonts is None:
        fonts = OxmlElement("w:rFonts")
        rpr.insert(0, fonts)
    for attr in ("w:asciiTheme", "w:hAnsiTheme", "w:eastAsiaTheme", "w:cstheme"):
        fonts.attrib.pop(qn(attr), None)
    for attr in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        fonts.set(qn(attr), name)
    if pt:
        f.size = Pt(pt)
    if color:
        f.color.rgb = rgb(color)
    if bold is not None:
        f.bold = bold
    if caps is not None:
        f.all_caps = caps
    if spacing is not None:
        sp = OxmlElement("w:spacing")
        sp.set(qn("w:val"), str(int(spacing * 20)))
        rpr.append(sp)


def para_fmt(style, before=0, after=0, line=None, keep_next=False, align=None):
    pf = style.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    if line:
        pf.line_spacing = line
    pf.keep_with_next = keep_next
    pf.widow_control = True
    if align is not None:
        pf.alignment = align


def border(ppr_owner, side, pt, color, space=0):
    ppr = ppr_owner.get_or_add_pPr()
    bdr = ppr.find(qn("w:pBdr"))
    if bdr is None:
        bdr = OxmlElement("w:pBdr")
        ppr.append(bdr)
    el = OxmlElement(f"w:{side}")
    el.set(qn("w:val"), "single")
    el.set(qn("w:sz"), str(int(pt * 8)))
    el.set(qn("w:space"), str(space))
    el.set(qn("w:color"), color)
    bdr.append(el)


def shade(ppr_owner, color):
    ppr = ppr_owner.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), color)
    ppr.append(shd)


def field(paragraph, code, font, pt, color):
    run = paragraph.add_run()
    set_font(run, font, pt, color)
    for kind, text in (("begin", None), (None, code), ("separate", None), (None, "1"),
                       ("end", None)):
        if kind:
            fc = OxmlElement("w:fldChar")
            fc.set(qn("w:fldCharType"), kind)
            run._r.append(fc)
        elif text == code:
            it = OxmlElement("w:instrText")
            it.set(qn("xml:space"), "preserve")
            it.text = f" {code} "
            run._r.append(it)
        else:
            t = OxmlElement("w:t")
            t.text = text
            run._r.append(t)


def page_x_of_y(paragraph, font, pt=8, color=b.MID_GRAY, words=("Page ", " of ")):
    r = paragraph.add_run(words[0])
    set_font(r, font, pt, color)
    field(paragraph, "PAGE", font, pt, color)
    r = paragraph.add_run(words[1])
    set_font(r, font, pt, color)
    field(paragraph, "NUMPAGES", font, pt, color)


def right_tab(paragraph, section):
    from docx.enum.text import WD_TAB_ALIGNMENT
    width = section.page_width - section.left_margin - section.right_margin
    ppr = paragraph._p.get_or_add_pPr()
    tabs = OxmlElement("w:tabs")
    for pos in (4680, 9360):
        clear = OxmlElement("w:tab")
        clear.set(qn("w:val"), "clear")
        clear.set(qn("w:pos"), str(pos))
        tabs.append(clear)
    ppr.append(tabs)
    paragraph.paragraph_format.tab_stops.add_tab_stop(width, WD_TAB_ALIGNMENT.RIGHT)


# ---------- document set-up ----------

def setup(doc, top=30, bottom=25, left=25, right=25, cover=False):
    s = doc.sections[0]
    s.page_width, s.page_height = Mm(210), Mm(297)
    s.top_margin, s.bottom_margin = Mm(top), Mm(bottom)
    s.left_margin, s.right_margin = Mm(left), Mm(right)
    s.header_distance = s.footer_distance = Mm(12.5)
    s.different_first_page_header_footer = cover
    return s


def theme_fonts(doc, major, minor):
    """Point the theme's heading and body fonts at the model fonts, so any style a person
    adds later in Word starts from them too."""
    import re
    from docx.opc.constants import RELATIONSHIP_TYPE as RT
    for rel in doc.part.rels.values():
        if rel.reltype == RT.THEME:
            part = rel.target_part
            xml = part.blob.decode()
            xml = re.sub(r'(<a:majorFont>\s*<a:latin typeface=")[^"]*', r"\g<1>" + major, xml)
            xml = re.sub(r'(<a:minorFont>\s*<a:latin typeface=")[^"]*', r"\g<1>" + minor, xml)
            part._blob = xml.encode()


def get_style(doc, name, kind=WD_STYLE_TYPE.PARAGRAPH, base=None):
    try:
        return doc.styles[name]
    except KeyError:
        st = doc.styles.add_style(name, kind)
        if base:
            st.base_style = doc.styles[base]
        st.quick_style = True
        return st


def brand_styles(doc):
    S, M, NB, MG = b.SANS, b.MONO, b.NEAR_BLACK, b.MID_GRAY
    spec = [
        ("Normal", S, 10.5, NB, 0, 8, 1.4, False),
        ("Title", S, 28, NB, 0, 8, 1.1, False),
        ("Subtitle", S, 14, MG, 0, 24, 1.3, False),
        ("Heading 1", S, 20, NB, 24, 8, 1.15, True),
        ("Heading 2", S, 15, NB, 18, 6, 1.2, True),
        ("Heading 3", b.SANS_MEDIUM, 11.5, NB, 12, 4, 1.3, True),
        ("List Bullet", S, 10.5, NB, 0, 4, 1.4, False),
        ("List Number", S, 10.5, NB, 0, 4, 1.4, False),
        ("Quote", b.SANS_LIGHT, 13, NB, 12, 12, 1.35, False),
        ("Caption", S, 8.5, MG, 4, 12, 1.3, False),
        ("Footer", M, 8, MG, 0, 0, 1.0, False),
        ("Header", M, 8, MG, 0, 0, 1.0, False),
    ]
    for name, font, pt, color, before, after, line, keep in spec:
        st = get_style(doc, name)
        set_font(st, font, pt, color, bold=False, caps=False)
        st.font.italic = False
        para_fmt(st, before, after, line, keep)
        if name == "Title" or name == "Subtitle":
            st.element.get_or_add_pPr().remove_all("w:pBdr")
            st.element.get_or_add_rPr().remove_all("w:spacing")
    q = doc.styles["Quote"]
    q.paragraph_format.left_indent = Mm(6)
    border(q.element, "left", 3, b.ORANGE, space=8)
    eb = get_style(doc, "Eyebrow", base="Normal")
    set_font(eb, b.MONO_MEDIUM, 8.5, MG, caps=True, spacing=0.85)
    para_fmt(eb, 0, 6, 1.2)
    co = get_style(doc, "Callout", base="Normal")
    para_fmt(co, 12, 12, 1.4)
    shade(co.element, b.LIGHT_GRAY)
    border(co.element, "top", 0.5, b.LIGHT_GRAY, space=5)
    border(co.element, "left", 3, b.ORANGE, space=6)
    border(co.element, "bottom", 0.5, b.LIGHT_GRAY, space=5)
    border(co.element, "right", 0.5, b.LIGHT_GRAY, space=6)
    co.paragraph_format.left_indent = Mm(4)
    co.paragraph_format.right_indent = Mm(4)
    q.paragraph_format.space_after = Pt(4)
    at = get_style(doc, "Attribution", base="Quote")
    set_font(at, M, 8, MG)
    para_fmt(at, 0, 12, 1.3)
    tn = get_style(doc, "Table Note", base="Caption")
    para_fmt(tn, 4, 12, 1.3)
    cd = get_style(doc, "Code", base="Normal")
    set_font(cd, M, 9, NB)
    para_fmt(cd, 6, 6, 1.4)
    shade(cd.element, b.LIGHT_GRAY)
    for name in ("List Bullet", "List Number"):
        doc.styles[name].paragraph_format.left_indent = Mm(6)
        doc.styles[name].paragraph_format.first_line_indent = Mm(-4.5)
    hl = get_style(doc, "Hyperlink", WD_STYLE_TYPE.CHARACTER)
    hl.font.color.rgb = rgb(NB)
    hl.font.underline = True
    theme_fonts(doc, S, S)


def azion_table_style(doc, header_font, body_font, header_pt=8.5, body_pt=9.5):
    xml = f"""
<w:style {nsdecls('w')} w:type="table" w:customStyle="1" w:styleId="AzionTable">
  <w:name w:val="Azion Table"/><w:basedOn w:val="TableNormal"/><w:uiPriority w:val="40"/><w:qFormat/>
  <w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>
  <w:rPr><w:rFonts w:ascii="{body_font}" w:hAnsi="{body_font}" w:cs="{body_font}"/><w:color w:val="{b.NEAR_BLACK}"/><w:sz w:val="{int(body_pt * 2)}"/></w:rPr>
  <w:tblPr><w:tblBorders>
      <w:top w:val="nil"/><w:left w:val="nil"/><w:right w:val="nil"/><w:insideV w:val="nil"/>
      <w:bottom w:val="single" w:sz="4" w:space="0" w:color="{b.WARM_GRAY}"/>
      <w:insideH w:val="single" w:sz="4" w:space="0" w:color="{b.WARM_GRAY}"/>
    </w:tblBorders>
    <w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tblCellMar>
  </w:tblPr>
  <w:tblStylePr w:type="firstRow">
    <w:rPr><w:rFonts w:ascii="{header_font}" w:hAnsi="{header_font}" w:cs="{header_font}"/><w:caps/><w:color w:val="{b.NEAR_BLACK}"/><w:sz w:val="{int(header_pt * 2)}"/></w:rPr>
    <w:tblPr/>
    <w:tcPr><w:tcBorders><w:bottom w:val="single" w:sz="8" w:space="0" w:color="{b.NEAR_BLACK}"/></w:tcBorders><w:shd w:val="clear" w:color="auto" w:fill="{b.LIGHT_GRAY}"/></w:tcPr>
  </w:tblStylePr>
</w:style>"""
    doc.styles.element.append(parse_xml(xml))


def fixed_grid(t, widths_mm):
    """Write the column grid and a fixed layout, so Word, LibreOffice and Google Docs all keep
    the widths the model sets instead of splitting the page evenly."""
    t.autofit = False
    for col, w in zip(t.columns, widths_mm):
        col.width = Mm(w)
    tblW = t._tbl.tblPr.find(qn("w:tblW"))
    if tblW is not None:
        tblW.set(qn("w:type"), "dxa")
        tblW.set(qn("w:w"), str(int(sum(widths_mm) * 56.7)))


def before_look(tblPr, el):
    """Keep tblPr children in schema order: tblInd, tblBorders and tblCellMar come before tblLook."""
    look = tblPr.find(qn("w:tblLook"))
    if look is not None:
        look.addprevious(el)
    else:
        tblPr.append(el)


def table(doc, rows, widths_mm, numeric=(), emphasis=None, header_font=b.MONO_MEDIUM,
          body_font=b.SANS, header_pt=8.5, body_pt=9.5, caps=True, total=False, indent_mm=0,
          total_font=b.SANS_MEDIUM):
    t = doc.add_table(rows=len(rows), cols=len(rows[0]))
    t.style = doc.styles["Azion Table"]
    t.alignment = WD_TABLE_ALIGNMENT.LEFT
    tblLook = t._tbl.tblPr.find(qn("w:tblLook"))
    if tblLook is None:
        tblLook = OxmlElement("w:tblLook")
        t._tbl.tblPr.append(tblLook)
    for k, v in {"w:firstRow": "1", "w:lastRow": "0", "w:firstColumn": "0", "w:lastColumn": "0",
                 "w:noHBand": "1", "w:noVBand": "1", "w:val": "0420"}.items():
        tblLook.set(qn(k), v)
    fixed_grid(t, widths_mm)
    for r, row in enumerate(rows):
        trPr = t.rows[r]._tr.get_or_add_trPr()
        trPr.append(OxmlElement("w:cantSplit"))
        if r == 0:
            trPr.append(OxmlElement("w:tblHeader"))
        for c, value in enumerate(row):
            cell = t.cell(r, c)
            cell.width = Mm(widths_mm[c])
            p = cell.paragraphs[0]
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.2
            run = p.add_run(value)
            last = total and r == len(rows) - 1
            if r == 0:
                set_font(run, header_font, header_pt, b.NEAR_BLACK, caps=caps)
                tcPr = cell._tc.get_or_add_tcPr()
                tcPr.append(parse_xml(f'<w:tcBorders {nsdecls("w")}><w:bottom w:val="single" '
                                      f'w:sz="8" w:space="0" w:color="{b.NEAR_BLACK}"/></w:tcBorders>'))
                tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:val="clear" w:color="auto" '
                                      f'w:fill="{b.LIGHT_GRAY}"/>'))
            elif last:
                set_font(run, total_font, body_pt, b.NEAR_BLACK, bold=total_font == b.LEGAL)
                tcPr = cell._tc.get_or_add_tcPr()
                tcPr.append(parse_xml(f'<w:tcBorders {nsdecls("w")}><w:top w:val="single" '
                                      f'w:sz="8" w:space="0" w:color="{b.NEAR_BLACK}"/></w:tcBorders>'))
            else:
                set_font(run, body_font, body_pt, b.NEAR_BLACK)
            if c in numeric:
                p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            if emphasis == r and c == 0:
                tcPr = cell._tc.get_or_add_tcPr()
                bd = OxmlElement("w:tcBorders")
                left = OxmlElement("w:left")
                for k, v in {"w:val": "single", "w:sz": "24", "w:space": "0",
                             "w:color": b.ORANGE}.items():
                    left.set(qn(k), v)
                bd.append(left)
                tcPr.append(bd)
    if indent_mm:
        ind = OxmlElement("w:tblInd")
        ind.set(qn("w:w"), str(int(indent_mm * 56.7)))
        ind.set(qn("w:type"), "dxa")
        before_look(t._tbl.tblPr, ind)
    return t


def logo(paragraph, height_mm=None):
    """Every document carries the default "Azion" wordmark, orange; never the extended lockup."""
    h = height_mm or LOGO_MM
    paragraph.add_run().add_picture(str(b.LOGO_DEFAULT), height=Mm(h),
                                    width=Mm(h * b.LOGO_RATIO["default"]))


LOGO_MM = 6  # 30 mm wide; the same size and place on every page of every document


def page_header(part, sec, label=None, font=b.MONO, rule=True):
    """The page header: the logo at the top-left margin, a short label at the right margin,
    a thin warm-gray rule under both."""
    p = part.paragraphs[0]
    right_tab(p, sec)
    p.paragraph_format.space_after = Pt(0)
    logo(p)
    if label:
        r = p.add_run("\t" + label)
        set_font(r, font, 8, b.MID_GRAY)
    if rule:
        border(p._p, "bottom", 0.5, b.WARM_GRAY, space=6)
    return p


def page_footer(part, sec, left, font=b.MONO):
    f = part.paragraphs[0]
    right_tab(f, sec)
    r = f.add_run(left + "\t")
    set_font(r, font, 8, b.MID_GRAY)
    page_x_of_y(f, font)


def doc_props(doc, title, author):
    cp = doc.core_properties
    cp.title, cp.author, cp.last_modified_by = title, author, author
    cp.language = "en-US"


def control_grid(doc, items, cols=3, label_font=b.MONO, value_font=b.SANS, value_pt=9.5):
    """Document control as a label-over-value grid, ruled above and below."""
    rows = -(-len(items) // cols)
    width = 160 / cols
    t = doc.add_table(rows=rows, cols=cols)
    t.alignment = WD_TABLE_ALIGNMENT.LEFT
    fixed_grid(t, [width] * cols)
    for row in t.rows:
        row._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
    for i, (k, v) in enumerate(items):
        cell = t.cell(i // cols, i % cols)
        cell.width = Mm(width)
        a = cell.paragraphs[0]
        a.paragraph_format.space_after = Pt(1)
        set_font(a.add_run(k.upper()), label_font, 7.5, b.MID_GRAY)
        c = cell.add_paragraph()
        c.paragraph_format.space_after = Pt(6)
        c.paragraph_format.line_spacing = 1.2
        set_font(c.add_run(v), value_font, value_pt, b.NEAR_BLACK)
    tblPr = t._tbl.tblPr
    bd = OxmlElement("w:tblBorders")
    for side, color, sz in (("top", b.NEAR_BLACK, 8), ("bottom", b.WARM_GRAY, 4)):
        el = OxmlElement(f"w:{side}")
        for k, v in {"w:val": "single", "w:sz": str(sz), "w:space": "0", "w:color": color}.items():
            el.set(qn(k), v)
        bd.append(el)
    before_look(tblPr, bd)
    mar = parse_xml(f'<w:tblCellMar {nsdecls("w")}><w:top w:w="100" w:type="dxa"/>'
                    '<w:left w:w="0" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tblCellMar>')
    before_look(tblPr, mar)
    return t


# ---------- commercial: proposal ----------

def proposal():
    doc = Document()
    sec = setup(doc, cover=True)
    brand_styles(doc)
    azion_table_style(doc, b.MONO_MEDIUM, b.SANS)
    doc_props(doc, "Edge delivery for Acme", "Jordan Smith")
    _bullets(doc)

    # cover: the logo stays in the header, in the same place as on every other page
    page_header(sec.first_page_header, sec, rule=False)
    p = doc.paragraphs[0] if doc.paragraphs else doc.add_paragraph()
    p.paragraph_format.space_before = Mm(78)
    p.paragraph_format.space_after = Mm(6)
    p.paragraph_format.right_indent = Mm(136)
    p.paragraph_format.line_spacing_rule = WD_LINE_SPACING.EXACTLY
    p.paragraph_format.line_spacing = Pt(5.7)
    shade(p._p, b.ORANGE)
    set_font(p.add_run(" "), b.SANS, 2)
    doc.add_paragraph("Proposal", style="Eyebrow")
    doc.add_paragraph("Edge delivery for Acme", style="Title")
    doc.add_paragraph("Moving acme.example.com to the Azion Web Platform in three phases",
                      style="Subtitle")
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_before = Mm(46)
    control_grid(doc, [("Prepared for", "Acme Corp"),
                       ("Prepared by", "Jordan Smith, Solutions Engineer"),
                       ("Date", "January 7, 2026"), ("Version", "1.0"),
                       ("Classification", "Confidential"), ("Valid until", "February 6, 2026")])
    doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)

    page_header(sec.header, sec, "Edge delivery for Acme")
    page_footer(sec.footer, sec, "Confidential · January 7, 2026")

    doc.add_paragraph("What this proposal covers", style="Heading 1")
    doc.add_paragraph(
        "Acme serves every page of acme.example.com from one origin region. This proposal moves "
        "the store front, the product images and the help center to the Azion Web Platform, so "
        "each page answers from the location closest to the customer, and keeps the checkout on "
        "the origin until the last phase.")
    doc.add_paragraph(
        "The pilot ran for six weeks on 10% of traffic. Its results, the plan for the full move and "
        "the commercial terms follow.")
    doc.add_paragraph("Requests to the origin fell by two thirds during the pilot, with no change "
                      "to the application code.", style="Callout")
    doc.add_paragraph("Scope", style="Heading 1")
    doc.add_paragraph("Workloads in each phase", style="Heading 2")
    table(doc, [("Workload", "Domain", "Requests per day", "Phase"),
                ("Store front", "store.example.com", "4,200,000", "1"),
                ("Product images", "img.example.com", "9,800,000", "1"),
                ("Help center", "help.example.com", "650,000", "2"),
                ("Checkout", "pay.example.com", "310,000", "3")],
          [48, 52, 40, 20], numeric=(2, 3), emphasis=4)
    doc.add_paragraph("Table 1. Workloads, their traffic and the phase that moves them. "
                      "Sample data.", style="Table Note")
    doc.add_paragraph("What Acme gets", style="Heading 2")
    for item in ["Every page served from the nearest location, with one versioned cache policy.",
                 "A firewall in front of every request, with WAF rules managed in one place.",
                 "Real-Time Metrics and Events for each workload, in one console."]:
        doc.add_paragraph(item, style="List Bullet")
    doc.add_paragraph("How the move runs", style="Heading 3")
    for item in ["Point a staging domain at Azion and compare responses for one week.",
                 "Move each phase behind a feature flag, 10% of traffic first.",
                 "Retire the old cache servers once the last phase holds for 30 days."]:
        doc.add_paragraph(item, style="List Number")
    doc.add_paragraph("We moved the store in a weekend, and the only people who noticed were "
                      "our customers.", style="Quote")
    doc.add_paragraph("Sam Lee, Head of Platform, Acme", style="Attribution")
    doc.add_paragraph("Commercial terms", style="Heading 1")
    doc.add_paragraph("Fees are monthly, billed on use, in US dollars. Volumes are the pilot "
                      "average scaled to all of phase 1 and 2.")
    table(doc, [("Service", "Unit", "Units per month", "Monthly (USD)"),
                ("Applications", "10,000 requests", "4,400", "2,200.00"),
                ("Firewall", "10,000 requests", "4,400", "3,520.00"),
                ("Real-Time Metrics", "Workload", "3", "75.00"),
                ("Total", "", "", "5,795.00")],
          [48, 42, 35, 35], numeric=(2, 3), total=True)
    doc.add_paragraph("Table 2. Estimated monthly fees. Sample prices; the order form sets the "
                      "final values.", style="Table Note")
    doc.add_paragraph("Next steps", style="Heading 1")
    doc.add_paragraph("Acme confirms the scope by January 21, 2026, and the pilot extends to "
                      "phase 1 on February 2, 2026.")
    out = b.OUT / "azion-proposal-acme-edge-delivery-2026-01-07.docx"
    doc.save(out)
    return out


def _bullets(doc):
    numbering = doc.part.numbering_part.element
    abs_xml = f"""
<w:abstractNum {nsdecls('w')} w:abstractNumId="90">
  <w:multiLevelType w:val="singleLevel"/>
  <w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/>
    <w:pPr><w:ind w:left="340" w:hanging="255"/></w:pPr><w:rPr><w:rFonts w:ascii="{b.SANS}" w:hAnsi="{b.SANS}"/><w:color w:val="{b.NEAR_BLACK}"/></w:rPr></w:lvl>
</w:abstractNum>"""
    abs_num = f"""
<w:abstractNum {nsdecls('w')} w:abstractNumId="91">
  <w:multiLevelType w:val="singleLevel"/>
  <w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/><w:lvlJc w:val="left"/>
    <w:pPr><w:ind w:left="340" w:hanging="255"/></w:pPr></w:lvl>
</w:abstractNum>"""
    first_num = numbering.find(qn("w:num"))
    for xml in (abs_xml, abs_num):
        el = parse_xml(xml)
        if first_num is not None:
            first_num.addprevious(el)
        else:
            numbering.append(el)
    for num_id, abs_id, style in ((90, 90, "List Bullet"), (91, 91, "List Number")):
        numbering.append(parse_xml(
            f'<w:num {nsdecls("w")} w:numId="{num_id}"><w:abstractNumId w:val="{abs_id}"/></w:num>'))
        ppr = doc.styles[style].element.get_or_add_pPr()
        ppr.remove_all("w:numPr")
        ppr.insert(0, parse_xml(
            f'<w:numPr {nsdecls("w")}><w:ilvl w:val="0"/><w:numId w:val="{num_id}"/></w:numPr>'))


# ---------- legal: contract ----------

def legal_styles(doc):
    G, NB = b.LEGAL, b.NEAR_BLACK
    spec = [
        ("Normal", 11, NB, 0, 6, 1.5, False, False, False),
        ("Title", 18, NB, 0, 6, 1.2, False, True, True),
        ("Subtitle", 11, b.MID_GRAY, 0, 18, 1.4, False, False, False),
        ("Heading 1", 11, NB, 18, 6, 1.5, True, True, True),
        ("List Number 2", 11, NB, 0, 6, 1.5, False, False, False),
        ("List Number 3", 11, NB, 0, 6, 1.5, False, False, False),
        ("Footer", 8, b.MID_GRAY, 0, 0, 1.0, False, False, False),
        ("Header", 8, b.MID_GRAY, 0, 0, 1.0, False, False, False),
    ]
    for name, pt, color, before, after, line, keep, bold, caps in spec:
        st = get_style(doc, name)
        set_font(st, G, pt, color, bold=bold, caps=caps)
        st.font.italic = False
        para_fmt(st, before, after, line, keep, WD_ALIGN_PARAGRAPH.LEFT)
        st.element.get_or_add_pPr().remove_all("w:pBdr")
        st.element.get_or_add_rPr().remove_all("w:spacing")
    dt = get_style(doc, "Defined Term", WD_STYLE_TYPE.CHARACTER)
    set_font(dt, G, bold=True)
    tn = get_style(doc, "Table Note", base="Normal")
    set_font(tn, G, 8.5, b.MID_GRAY)
    para_fmt(tn, 4, 12, 1.3)
    tn.paragraph_format.left_indent = Mm(10)
    theme_fonts(doc, G, G)
    numbering = doc.part.numbering_part.element
    levels = [("decimal", "%1.", "Heading 1", 0, 567), ("decimal", "%1.%2.", "List Number 2", 0, 567),
              ("decimal", "%1.%2.%3.", "List Number 3", 567, 794),
              ("lowerLetter", "(%4)", None, 1361, 454)]
    lvls = ""
    for i, (fmt, text_, style, left, hanging) in enumerate(levels):
        pstyle = f'<w:pStyle w:val="{doc.styles[style].style_id}"/>' if style else ""
        bold = "<w:b/>" if i == 0 else "<w:b w:val=\"0\"/>"
        lvls += (f'<w:lvl w:ilvl="{i}"><w:start w:val="1"/><w:numFmt w:val="{fmt}"/>{pstyle}'
                 f'<w:lvlText w:val="{text_}"/><w:lvlJc w:val="left"/>'
                 f'<w:pPr><w:ind w:left="{left + hanging}" w:hanging="{hanging}"/></w:pPr>'
                 f'<w:rPr><w:rFonts w:ascii="{G}" w:hAnsi="{G}"/>{bold}</w:rPr></w:lvl>')
    el = parse_xml(f'<w:abstractNum {nsdecls("w")} w:abstractNumId="80">'
                   f'<w:multiLevelType w:val="multilevel"/>{lvls}</w:abstractNum>')
    first_num = numbering.find(qn("w:num"))
    if first_num is not None:
        first_num.addprevious(el)
    else:
        numbering.append(el)
    numbering.append(parse_xml(
        f'<w:num {nsdecls("w")} w:numId="80"><w:abstractNumId w:val="80"/></w:num>'))
    for i, (_, _, style, _, _) in enumerate(levels):
        if not style:
            continue
        ppr = doc.styles[style].element.get_or_add_pPr()
        ppr.remove_all("w:numPr")
        ppr.insert(0, parse_xml(
            f'<w:numPr {nsdecls("w")}><w:ilvl w:val="{i}"/><w:numId w:val="80"/></w:numPr>'))


def clause(doc, title, subs):
    doc.add_paragraph(title, style="Heading 1")
    for sub in subs:
        if isinstance(sub, tuple):
            p = doc.add_paragraph(style="List Number 2")
            p.add_run(sub[0])
            p.add_run(sub[1]).style = doc.styles["Defined Term"]
            p.add_run(sub[2])
        else:
            doc.add_paragraph(sub, style="List Number 2")


def contract():
    doc = Document()
    sec = setup(doc, top=30, bottom=25, left=25, right=25)
    legal_styles(doc)
    azion_table_style(doc, b.LEGAL, b.LEGAL, header_pt=8.5, body_pt=10)
    doc_props(doc, "Master services agreement", "Legal")

    # the logo is in the page header on every page; page 1 opens on the title block
    page_header(sec.header, sec, "Contract no. [CONTRACT NUMBER]", font=b.LEGAL)
    page_footer(sec.footer, sec, "Initials: ______ / ______", font=b.LEGAL)

    p = doc.paragraphs[0] if doc.paragraphs else doc.add_paragraph()
    p.style = doc.styles["Title"]
    p.add_run("Master services agreement")
    doc.add_paragraph("Contract no. [CONTRACT NUMBER] · Version 1.0 · January 7, 2026",
                      style="Subtitle")
    parties = doc.add_paragraph()
    parties.add_run("This Master Services Agreement (the “")
    parties.add_run("Agreement").style = doc.styles["Defined Term"]
    parties.add_run("”) is made between [AZION LEGAL NAME], [ADDRESS], [TAX ID] (“")
    parties.add_run("Azion").style = doc.styles["Defined Term"]
    parties.add_run("”), and Acme Corp, [ADDRESS], [TAX ID] (the “")
    parties.add_run("Customer").style = doc.styles["Defined Term"]
    parties.add_run("”), each a “")
    parties.add_run("Party").style = doc.styles["Defined Term"]
    parties.add_run("”.")

    clause(doc, "Definitions", [
        ("In this Agreement, “", "Services", "” means the Azion Web Platform products listed in "
         "each Order Form signed by both Parties."),
        ("“", "Order Form", "” means a document that names the Services, their quantities, the "
         "fees and the term, and that refers to this Agreement."),
        "[CLAUSE TEXT FROM LEGAL]",
    ])
    clause(doc, "Services", [
        "Azion provides the Services described in each Order Form, under the service levels in "
        "Annex A.",
        "The Customer uses the Services only for its own workloads and under the acceptable use "
        "policy published by Azion.",
    ])
    doc.add_paragraph("The fees for each Service are set in the Order Form:", style="List Number 3")
    table(doc, [("Service", "Unit", "Monthly fee (USD)"),
                ("Applications", "Per 10,000 requests", "0.50"),
                ("Firewall", "Per 10,000 requests", "0.80"),
                ("Real-Time Metrics", "Per workload", "25.00")],
          [55, 55, 40], numeric=(2,), header_font=b.LEGAL, body_font=b.LEGAL, body_pt=10,
          indent_mm=10)
    doc.add_paragraph("Sample values; the fees come from the Order Form.", style="Table Note")
    clause(doc, "Term and termination", [
        "This Agreement starts on the date of the last signature and runs until every Order Form "
        "has ended.",
        "Either Party may end this Agreement on [NOTICE PERIOD] written notice if the other Party "
        "breaches it and does not cure the breach within that period.",
        "[CLAUSE TEXT FROM LEGAL]",
    ])
    clause(doc, "Confidentiality", ["[CLAUSE TEXT FROM LEGAL]"])
    clause(doc, "Governing law", ["[CLAUSE TEXT FROM LEGAL]"])

    sig_intro = doc.add_paragraph("Signed by the Parties on the dates below.")
    sig_intro.paragraph_format.space_before = Pt(18)
    sig_intro.paragraph_format.keep_with_next = True
    sig = doc.add_table(rows=1, cols=2)
    for col, party in enumerate(["[AZION LEGAL NAME]", "Acme Corp"]):
        cell = sig.cell(0, col)
        cell.width = Mm(80)
        first = cell.paragraphs[0]
        first.paragraph_format.space_before = Pt(40)
        first.paragraph_format.keep_with_next = True
        first.paragraph_format.right_indent = Mm(8)
        border(first._p, "bottom", 0.75, b.NEAR_BLACK, space=1)
        for i, line in enumerate([party, "Name:", "Title:", "Date:"]):
            q = cell.add_paragraph()
            run = q.add_run(line)
            if i == 0:
                run.bold = True
            q.paragraph_format.keep_with_next = True
            q.paragraph_format.space_after = Pt(2)
    trPr = sig.rows[0]._tr.get_or_add_trPr()
    trPr.append(OxmlElement("w:cantSplit"))
    out = b.OUT / "azion-contract-acme-msa-2026-01-07.docx"
    doc.save(out)
    return out


# ---------- corporate: policy ----------

def policy():
    doc = Document()
    sec = setup(doc)
    brand_styles(doc)
    azion_table_style(doc, b.MONO_MEDIUM, b.SANS)
    doc_props(doc, "Acceptable use of company devices", "People team")
    _bullets(doc)

    page_header(sec.header, sec, "[DOCUMENT CODE] · Version 1.0")
    page_footer(sec.footer, sec, "Internal · Acceptable use of company devices")

    p = doc.paragraphs[0] if doc.paragraphs else doc.add_paragraph()
    p.style = doc.styles["Eyebrow"]
    p.add_run("Policy")
    doc.add_paragraph("Acceptable use of company devices", style="Title")
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(4)
    control_grid(doc, [("Code", "[DOCUMENT CODE]"), ("Version", "1.0"),
                       ("Owner", "People team"), ("Approved by", "[APPROVER]"),
                       ("Effective", "January 7, 2026"), ("Next review", "January 7, 2027")])
    doc.add_paragraph("Purpose", style="Heading 1")
    doc.add_paragraph("This policy sets how people at Azion use the laptops and phones the "
                      "company provides, so customer data and company work stay protected.")
    doc.add_paragraph("Scope", style="Heading 1")
    doc.add_paragraph("It applies to every employee, contractor and intern who uses a device "
                      "Azion owns or manages, in the office, at home or while travelling.")
    doc.add_paragraph("Rules", style="Heading 1")
    for item in ["Keep the disk encrypted and the operating system up to date.",
                 "Lock the screen whenever you step away.",
                 "Install software only from the company catalog.",
                 "Report a lost or stolen device to the security team within one hour."]:
        doc.add_paragraph(item, style="List Bullet")
    doc.add_paragraph("A device that misses two updates in a row loses access to company "
                      "systems until it is updated.", style="Callout")
    doc.add_paragraph("Responsibilities", style="Heading 1")
    table(doc, [("Role", "Responsibility"),
                ("Every person", "Follows the rules above and reports incidents at once."),
                ("Manager", "Confirms that new team members received this policy."),
                ("Security team", "Monitors device compliance and answers reports within "
                                  "one hour."),
                ("People team", "Owns this policy and reviews it every year.")],
          [45, 115])
    doc.add_paragraph("Revision history", style="Heading 1")
    table(doc, [("Version", "Date", "Change", "Approved by"),
                ("1.0", "2026-01-07", "First version.", "[APPROVER]")],
          [22, 30, 70, 38])
    out = b.OUT / "azion-policy-device-use-2026-01-07.docx"
    doc.save(out)
    return out


if __name__ == "__main__":
    for fn in (proposal, contract, policy):
        print(fn())
