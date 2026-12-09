from lxml import etree
from pptx import Presentation
from pptx.chart.data import CategoryChartData
from pptx.dml.color import RGBColor
from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.opc.constants import RELATIONSHIP_TYPE as RT
from pptx.oxml.ns import qn
from pptx.util import Emu, Pt

import brand as b

DECK = "Acme briefing"
CLASSIFICATION = "Confidential · Sample data"


def px(v):
    return Emu(int(round(v * 6350)))


def rgb(h):
    return RGBColor.from_string(h)


def set_theme(prs):
    part = prs.slide_master.part.part_related_by(RT.THEME)
    part._blob = b.patch_theme_xml(part.blob.decode("utf-8"), dark=True).encode("utf-8")


def background(slide):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = rgb(b.BLACK)


LEADING = {60: 64, 54: 58, 36: 40, 24: 30, 20: 28, 16: 22, 14: 18, 72: 72, 10: 12}


def text(slide, x, y, w, h, value, font=b.SANS, pt=20, color=b.WARM_GRAY, line=None,
         caps=False, tracking=None, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, space_after=0):
    box = slide.shapes.add_textbox(px(x), px(y), px(w), px(h))
    tf = box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = anchor
    lines = value if isinstance(value, list) else [value]
    for i, item in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        p.line_spacing = Pt(line or LEADING[pt])
        p.space_after = Pt(space_after)
        run = p.add_run()
        run.text = item.upper() if caps else item
        f = run.font
        f.name = font
        f.size = Pt(pt)
        f.color.rgb = rgb(color)
        if tracking:
            run._r.get_or_add_rPr().set("spc", str(int(pt * tracking * 100)))
    return box


def rect(slide, x, y, w, h, color):
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, px(x), px(y), px(w), px(h))
    shape.fill.solid()
    shape.fill.fore_color.rgb = rgb(color)
    shape.line.fill.background()
    shape.shadow.inherit = False
    return shape


def eyebrow(slide, x, y, label, w=1200):
    rect(slide, x, y + 8, 12, 12, b.ORANGE)
    text(slide, x + 24, y, w, 28, label, font=b.MONO_MEDIUM, pt=14, color=b.LIGHT_GRAY, caps=True, tracking=0.1)


def title_zone(slide, label, title):
    eyebrow(slide, 96, 96, label)
    text(slide, 96, 140, 1392, 144, title, pt=36, color=b.LIGHT_GRAY)


def logo(slide, path, ratio, x, y, height):
    slide.shapes.add_picture(str(path), px(x), px(y), px(height * ratio), px(height))


def footer(slide, number):
    logo(slide, b.LOGO_DEFAULT, b.LOGO_RATIO["default"], 96, 1004, 24)
    text(slide, 264, 1006, 1200, 24, f"{DECK} · {CLASSIFICATION}", font=b.MONO, pt=10)
    text(slide, 1624, 1006, 200, 24, f"{number:02d}", font=b.MONO, pt=10,
         align=PP_ALIGN.RIGHT)


def new_slide(prs, number=None):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    background(slide)
    if number:
        footer(slide, number)
    return slide


def cover(prs):
    s = new_slide(prs)
    logo(s, b.LOGO_DEFAULT, b.LOGO_RATIO["default"], 96, 96, 40)
    eyebrow(s, 96, 548, "Customer briefing")
    text(s, 96, 592, 1392, 256, "Faster pages for Acme, served from the edge",
         pt=60, color=b.LIGHT_GRAY)
    text(s, 96, 872, 1392, 40, "Moving acme.example.com to the Azion Web Platform",
         pt=24)
    text(s, 96, 1006, 1200, 24, "January 7, 2026 · Jordan Smith, Solutions Engineer",
         font=b.MONO, pt=10)


def agenda(prs, n):
    s = new_slide(prs, n)
    title_zone(s, "Agenda", "What we will cover today")
    items = ["Where Acme is today", "What changes with Azion", "What the pilot showed",
             "Next steps"]
    for i, item in enumerate(items):
        y = 340 + i * 132
        text(s, 96, y, 120, 40, f"{i + 1:02d}", font=b.MONO, pt=24, color=b.ORANGE)
        text(s, 216, y, 940, 40, item, pt=24, color=b.LIGHT_GRAY)
        rect(s, 96, y + 92, 1056, 1, b.MID_GRAY)


def section(prs, n, number, title):
    s = new_slide(prs, n)
    rect(s, 96, 404, 96, 8, b.ORANGE)
    eyebrow(s, 96, 440, f"{number:02d}", w=600)
    text(s, 96, 484, 1392, 140, title, pt=54, color=b.LIGHT_GRAY)


def title_body(prs, n):
    s = new_slide(prs, n)
    title_zone(s, "Today", "Most requests still travel to a single origin")
    text(s, 96, 320, 1056, 616, [
        "Every page of acme.example.com is built in one region, far from most customers.",
        "Peaks on launch days push origin load past what the servers were sized for.",
        "Security rules live in three places and drift apart between releases.",
    ], pt=20, space_after=18)


def two_columns(prs, n):
    s = new_slide(prs, n)
    title_zone(s, "What changes", "The same site, closer to every customer")
    for x, head, rows in [
        (96, "Today", ["One origin region", "Cache rules per server", "Firewall at the origin"]),
        (976, "With Azion", ["Served from the nearest location", "One cache policy, versioned",
                             "Firewall in front of every request"]),
    ]:
        rect(s, x, 320, 848, 616, b.NEAR_BLACK)
        eyebrow(s, x + 40, 360, head, w=760)
        text(s, x + 40, 420, 768, 480, rows, pt=20, space_after=18)


def statement(prs, n):
    s = new_slide(prs, n)
    eyebrow(s, 96, 380, "The goal")
    text(s, 96, 424, 1584, 300,
         "Every page answers from the location closest to the customer.",
         pt=54, color=b.LIGHT_GRAY)


def big_numbers(prs, n):
    s = new_slide(prs, n)
    title_zone(s, "Pilot results", "What six weeks on Azion showed")
    for i, (value, label) in enumerate([("94%", "Cache hit ratio"), ("18 ms", "Median latency"),
                                        ("3x", "Fewer requests to the origin")]):
        x = 96 + i * 576
        rect(s, x, 400, 8, 160, b.ORANGE)
        text(s, x + 32, 408, 512, 144, value, font=b.MONO, pt=72, color=b.LIGHT_GRAY,
             anchor=MSO_ANCHOR.MIDDLE)
        text(s, x + 32, 584, 512, 44, label, pt=16)


def product_visual(prs, n):
    s = new_slide(prs, n)
    title_zone(s, "In the console", "One place to see every request Acme serves")
    frame = rect(s, 96, 320, 1728, 616, b.NEAR_BLACK)
    frame.line.color.rgb = rgb(b.DARK_LAVENDER)
    text(s, 96, 600, 1728, 60,
         ["Product visual from Marketing › Assets, exported with motion=\"still\"",
          "Centered in this frame, never stretched"],
         font=b.MONO, pt=14, color=b.MID_GRAY, align=PP_ALIGN.CENTER)


def style_chart(chart):
    chart.font.name = b.SANS
    chart.font.size = Pt(16)
    chart.font.color.rgb = rgb(b.WARM_GRAY)
    chart.has_legend = True
    chart.legend.position = XL_LEGEND_POSITION.TOP
    chart.legend.include_in_layout = False
    chart.legend.font.color.rgb = rgb(b.WARM_GRAY)
    va, ca = chart.value_axis, chart.category_axis
    va.has_major_gridlines = True
    va.major_gridlines.format.line.color.rgb = rgb(b.MID_GRAY)
    va.major_gridlines.format.line.width = Pt(0.5)
    va.format.line.fill.background()
    ca.format.line.color.rgb = rgb(b.MID_GRAY)
    for axis in (va, ca):
        axis.tick_labels.font.color.rgb = rgb(b.WARM_GRAY)
        axis.tick_labels.font.size = Pt(16)


def chart(prs, n):
    s = new_slide(prs, n)
    title_zone(s, "Origin traffic", "Requests to the origin fell by two thirds in six weeks")
    data = CategoryChartData()
    data.categories = [f"Week {i}" for i in range(1, 7)]
    data.add_series("Origin (millions)", (12, 10, 8, 6, 5, 4))
    data.add_series("Served at the edge (millions)", (2, 4, 7, 9, 10, 11))
    gf = s.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, px(96), px(320), px(1728), px(560),
                            data)
    c = gf.chart
    style_chart(c)
    for series, color in zip(c.plots[0].series, [b.ORANGE, b.MID_GRAY]):
        series.format.fill.solid()
        series.format.fill.fore_color.rgb = rgb(color)
    c.plots[0].gap_width = 80
    text(s, 96, 904, 1728, 24, "Source: Acme pilot, Real-Time Metrics, sample data",
         font=b.MONO, pt=10)


def cell_border(cell, color, width_pt, side="lnB"):
    tcPr = cell._tc.get_or_add_tcPr()
    for tag in ("lnL", "lnR", "lnT", "lnB"):
        ln = etree.SubElement(tcPr, qn(f"a:{tag}"))
        if tag == side:
            ln.set("w", str(int(width_pt * 12700)))
            fill = etree.SubElement(ln, qn("a:solidFill"))
            etree.SubElement(fill, qn("a:srgbClr")).set("val", color)
        else:
            ln.set("w", "0")
            etree.SubElement(ln, qn("a:noFill"))


def table(prs, n):
    s = new_slide(prs, n)
    title_zone(s, "Pilot scope", "Three workloads move first, the checkout last")
    rows = [("Workload", "Domain", "Requests per day", "Cache TTL"),
            ("Store front", "store.example.com", "4,200,000", "1 h"),
            ("Product images", "img.example.com", "9,800,000", "30 d"),
            ("Help center", "help.example.com", "650,000", "12 h"),
            ("Checkout", "pay.example.com", "310,000", "No cache")]
    shape = s.shapes.add_table(len(rows), 4, px(96), px(320), px(1728), px(64 * len(rows)))
    tbl = shape.table
    tblPr = tbl._tbl.tblPr
    for attr in ("firstRow", "bandRow"):
        tblPr.set(attr, "0")
    style = tblPr.find(qn("a:tableStyleId"))
    if style is not None:
        style.text = "{5940675A-B579-460E-94D1-54222C63F5DA}"
    widths = [520, 520, 400, 288]
    for i, w in enumerate(widths):
        tbl.columns[i].width = px(w)
    for r, row in enumerate(rows):
        tbl.rows[r].height = px(64)
        for c, value in enumerate(row):
            cell = tbl.cell(r, c)
            cell.fill.solid()
            cell.fill.fore_color.rgb = rgb(b.NEAR_BLACK if r == 0 else b.BLACK)
            cell.margin_left = cell.margin_right = px(16)
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            tf = cell.text_frame
            p = tf.paragraphs[0]
            p.alignment = PP_ALIGN.RIGHT if c == 2 and r > 0 else PP_ALIGN.LEFT
            run = p.add_run()
            run.text = value.upper() if r == 0 else value
            f = run.font
            f.name = b.MONO_MEDIUM if r == 0 else b.SANS
            f.size = Pt(14 if r == 0 else 16)
            f.color.rgb = rgb(b.LIGHT_GRAY if r == 0 else b.WARM_GRAY)
            cell_border(cell, b.MID_GRAY, 0.75)
    rect(s, 96, 320 + 64 * 4, 8, 64, b.ORANGE)
    text(s, 96, 904, 1728, 24, "Source: Acme traffic report, December 2025, sample data",
         font=b.MONO, pt=10)


def quote(prs, n):
    s = new_slide(prs, n)
    rect(s, 96, 360, 8, 240, b.ORANGE)
    text(s, 136, 360, 1392, 360,
         "We moved the store in a weekend, and the only people who noticed were our customers.",
         font=b.SANS_LIGHT, pt=36, color=b.LIGHT_GRAY, line=44)
    text(s, 136, 760, 1200, 56, ["Sam Lee", "Head of Platform, Acme"], pt=16)


def closing(prs):
    s = new_slide(prs)
    ratio = b.LOGO_RATIO["tagline"]
    logo(s, b.LOGO_TAGLINE, ratio, (1920 - 56 * ratio) / 2, 480, 56)
    text(s, 96, 640, 1728, 40, "Start the pilot on February 2", pt=24,
         align=PP_ALIGN.CENTER)
    text(s, 96, 720, 1728, 24, "jordan.smith@example.com · azion.com", font=b.MONO, pt=10, align=PP_ALIGN.CENTER)


def main():
    prs = Presentation()
    prs.slide_width, prs.slide_height = px(1920), px(1080)
    set_theme(prs)
    prs.core_properties.title = "Faster pages for Acme, served from the edge"
    prs.core_properties.author = "Jordan Smith"
    cover(prs)
    agenda(prs, 2)
    section(prs, 3, 1, "Where Acme is today")
    title_body(prs, 4)
    two_columns(prs, 5)
    statement(prs, 6)
    big_numbers(prs, 7)
    product_visual(prs, 8)
    chart(prs, 9)
    table(prs, 10)
    quote(prs, 11)
    closing(prs)
    out = b.OUT / "azion-acme-briefing-2026-01-07.pptx"
    prs.save(out)
    print(out)


if __name__ == "__main__":
    main()
