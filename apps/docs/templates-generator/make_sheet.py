import openpyxl.workbook.workbook as wbmod
from openpyxl.chart import BarChart, Reference
from openpyxl.chart.shapes import GraphicalProperties
from openpyxl.chart.text import RichText
from openpyxl.drawing.image import Image
from openpyxl.drawing.line import LineProperties
from openpyxl.drawing.text import CharacterProperties, Font as DFont, Paragraph, ParagraphProperties
from openpyxl.styles import Alignment, Border, Font, NamedStyle, PatternFill, Protection, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.table import Table, TableStyleInfo
from openpyxl.writer import theme as theme_mod

import brand as b

wbmod.DEFAULT_FONT = Font(name=b.SANS, sz=10, family=2, scheme="minor")
from openpyxl import Workbook  # noqa: E402

FMT = {
    "integer": "#,##0", "decimal": "#,##0.00", "percent": "0.0%", "usd": '"$"#,##0.00',
    "date": "yyyy-mm-dd",
}


def fill(h):
    return PatternFill("solid", fgColor=h)


def side(pt, color):
    return Side(style="thin" if pt <= 0.75 else "medium", color=color)


def named_styles(wb):
    defs = {
        "Azion Title": dict(font=Font(name=b.SANS, sz=20, color=b.NEAR_BLACK)),
        "Azion Subtitle": dict(font=Font(name=b.SANS, sz=11, color=b.MID_GRAY)),
        "Azion Eyebrow": dict(font=Font(name=b.MONO_MEDIUM, sz=8, color=b.MID_GRAY)),
        "Azion Header": dict(font=Font(name=b.MONO_MEDIUM, sz=9, color=b.LIGHT_GRAY),
                             fill=fill(b.NEAR_BLACK),
                             alignment=Alignment(vertical="center", wrap_text=True)),
        "Azion Label": dict(font=Font(name=b.SANS, sz=9, color=b.MID_GRAY)),
        "Azion Big number": dict(font=Font(name=b.MONO, sz=24, color=b.NEAR_BLACK),
                                 border=Border(left=Side(style="thick", color=b.ORANGE)),
                                 alignment=Alignment(horizontal="left", indent=1, vertical="center")),
        "Input": dict(font=Font(name=b.SANS, sz=10, color=b.NEAR_BLACK), fill=fill(b.LIGHT_GRAY),
                      border=Border(bottom=side(1, b.WARM_GRAY)),
                      protection=Protection(locked=False)),
        "Calculated": dict(font=Font(name=b.SANS, sz=10, color=b.NEAR_BLACK),
                           border=Border(bottom=side(0.5, b.WARM_GRAY)),
                           protection=Protection(locked=True)),
        "Check": dict(font=Font(name=b.SANS_MEDIUM, sz=10, color=b.DEEP_ORANGE)),
        "Total": dict(font=Font(name=b.SANS_MEDIUM, sz=10, color=b.NEAR_BLACK),
                      border=Border(top=side(1, b.NEAR_BLACK))),
        "Body": dict(font=Font(name=b.SANS, sz=10, color=b.NEAR_BLACK),
                     border=Border(bottom=side(0.5, b.WARM_GRAY))),
    }
    for name, kw in defs.items():
        wb.add_named_style(NamedStyle(name=name, **kw))


def caps(v):
    return v.upper()


def chart_text(pt, color, font=b.SANS):
    cp = CharacterProperties(latin=DFont(typeface=font), sz=int(pt * 100), solidFill=color)
    return RichText(p=[Paragraph(pPr=ParagraphProperties(defRPr=cp), endParaRPr=cp)])


def about(ws, sheets):
    ws.sheet_view.showGridLines = False
    ws.sheet_properties.tabColor = b.ORANGE
    ws.column_dimensions["A"].width = 2
    ws.column_dimensions["B"].width = 22
    ws.column_dimensions["C"].width = 70
    img = Image(str(b.LOGO_DEFAULT))
    img.height, img.width = 24, 120
    ws.add_image(img, "B2")
    ws.row_dimensions[2].height = 22
    ws["B4"], ws["B5"], ws["B6"] = caps("Model"), "Acme pricing model", \
        "Monthly cost of the Azion services in the Acme proposal, by service."
    ws["B4"].style, ws["B5"].style, ws["B6"].style = "Azion Eyebrow", "Azion Title", "Azion Subtitle"
    ws.row_dimensions[5].height = 30
    fields = [("Owner", "Jordan Smith"), ("Source", "Acme traffic report, December 2025 (sample data)"),
              ("Last updated", "2026-01-07"), ("Version", "1.0"), ("Classification", "Confidential"),
              ("Contact", "jordan.smith@example.com")]
    for i, (k, v) in enumerate(fields):
        ws.cell(8 + i, 2, k).style = "Azion Label"
        ws.cell(8 + i, 3, v).font = Font(name=b.SANS, sz=10, color=b.NEAR_BLACK)
    row = 15
    ws.cell(row, 2, caps("How to use it")).style = "Azion Eyebrow"
    for i, step in enumerate(["Type the monthly volume and the unit price in the light-gray cells "
                              "of the Pricing sheet.",
                              "Set the budget on the Summary sheet.",
                              "Read the total and the budget check on the Summary sheet."], 1):
        ws.cell(row + i, 2, f"{i}.").font = Font(name=b.SANS, sz=10, color=b.MID_GRAY)
        ws.cell(row + i, 3, step).font = Font(name=b.SANS, sz=10)
    row += 5
    ws.cell(row, 2, caps("Sheets")).style = "Azion Eyebrow"
    for i, (name, what) in enumerate(sheets, 1):
        c = ws.cell(row + i, 2, name)
        c.hyperlink = f"#'{name}'!A1"
        c.font = Font(name=b.SANS, sz=10, color=b.NEAR_BLACK, underline="single")
        ws.cell(row + i, 3, what).font = Font(name=b.SANS, sz=10)
    row += len(sheets) + 2
    ws.cell(row, 2, caps("Legend")).style = "Azion Eyebrow"
    for i, (style, what) in enumerate([("Input", "A value you type"),
                                       ("Calculated", "A formula; don't type over it"),
                                       ("Check", "A warning that says why")], 1):
        c = ws.cell(row + i, 2, style)
        c.style = style
        ws.cell(row + i, 3, what).font = Font(name=b.SANS, sz=10)


def pricing(ws):
    ws.title = "Pricing"
    head = ["Service", "Unit", "Plan", "Monthly volume", "Unit price (USD)", "Monthly cost (USD)"]
    rows = [("Applications", "10,000 requests", "Business", 13_500, 0.50),
            ("Firewall", "10,000 requests", "Business", 13_500, 0.80),
            ("Image Processor", "1,000 images", "Business", 2_940, 0.30),
            ("Real-Time Metrics", "Workload", "Business", 3, 25.00),
            ("Edge DNS", "Million queries", "Starter", 40, 0.40)]
    ws.append(head)
    for r in rows:
        ws.append(list(r) + [None])
    n = len(rows) + 1
    for i in range(2, n + 1):
        ws.cell(i, 6, f"=D{i}*E{i}")
    widths = [22, 18, 14, 18, 18, 20]
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[chr(64 + i)].width = w
    for c in range(1, 7):
        cell = ws.cell(1, c)
        cell.style = "Azion Header"
        cell.value = caps(cell.value)
        if c >= 4:
            cell.alignment = Alignment(horizontal="right", vertical="center", wrap_text=True)
    ws.row_dimensions[1].height = 24
    for r in range(2, n + 1):
        for c in range(1, 7):
            cell = ws.cell(r, c)
            cell.style = {4: "Input", 5: "Input", 6: "Calculated"}.get(c, "Body")
        ws.cell(r, 4).number_format = FMT["integer"]
        ws.cell(r, 5).number_format = FMT["usd"]
        ws.cell(r, 6).number_format = FMT["usd"]
    total = n + 1
    ws.cell(total, 1, "Total").style = "Total"
    for c in range(2, 7):
        ws.cell(total, c).style = "Total"
    ws.cell(total, 6, f"=SUM(F2:F{n})").number_format = FMT["usd"]
    t = Table(displayName="tbl_pricing", ref=f"A1:F{n}")
    t.tableStyleInfo = TableStyleInfo(name="TableStyleLight1", showRowStripes=False,
                                      showColumnStripes=False, showFirstColumn=False,
                                      showLastColumn=False)
    ws.add_table(t)
    ws.freeze_panes = "B2"
    dv = DataValidation(type="list", formula1="=Lists!$A$2:$A$4", allow_blank=False)
    ws.add_data_validation(dv)
    dv.add(f"C2:C{n}")
    for r in range(2, n + 1):
        ws.cell(r, 3).style = "Input"
    return n


def summary(ws, last):
    ws.sheet_view.showGridLines = False
    ws.column_dimensions["A"].width = 2
    for col in "BCDEFG":
        ws.column_dimensions[col].width = 26 if col in "BDF" else 4
    ws["B2"], ws["B3"], ws["B4"] = caps("Summary"), "Monthly cost for Acme", \
        "Sample data · Pricing sheet, January 2026"
    ws["B2"].style, ws["B3"].style, ws["B4"].style = "Azion Eyebrow", "Azion Title", "Azion Subtitle"
    ws.row_dimensions[3].height = 30
    figures = [("B", "=Pricing!F" + str(last + 1), '"$"#,##0', "Monthly cost (USD)"),
               ("D", f"=COUNTA(Pricing!A2:A{last})", FMT["integer"], "Services"),
               ("F", f"=MAX(Pricing!F2:F{last})", '"$"#,##0', "Largest line (USD)")]
    for col, formula, fmt, label in figures:
        c = ws[f"{col}6"]
        c.value, c.style, c.number_format = formula, "Azion Big number", fmt
        ws[f"{col}7"].value, ws[f"{col}7"].style = label, "Azion Label"
    ws.row_dimensions[6].height = 36
    ws["B9"].value, ws["B9"].style = "Budget (USD)", "Azion Label"
    ws["B10"].value, ws["B10"].style, ws["B10"].number_format = 18000, "Input", FMT["usd"]
    ws["D10"].value = '=IF(B6>B10,"Over budget by "&TEXT(B6/B10-1,"0%"),"Within budget")'
    ws["D10"].style = "Check"

    ch = BarChart()
    ch.type = "bar"
    ch.title = None
    ch.legend = None
    ch.style = 2
    data = Reference(ws.parent["Pricing"], min_col=6, min_row=1, max_row=last)
    cats = Reference(ws.parent["Pricing"], min_col=1, min_row=2, max_row=last)
    ch.add_data(data, titles_from_data=True)
    ch.set_categories(cats)
    s = ch.series[0]
    s.graphicalProperties = GraphicalProperties(solidFill=b.ORANGE, ln=LineProperties(noFill=True))
    ch.y_axis.majorGridlines.spPr = GraphicalProperties(ln=LineProperties(solidFill=b.WARM_GRAY,
                                                                          w=6350))
    ch.y_axis.number_format = '"$"#,##0'
    ch.y_axis.delete = False
    ch.x_axis.delete = False
    ch.y_axis.txPr = chart_text(9, b.MID_GRAY)
    ch.x_axis.txPr = chart_text(9, b.NEAR_BLACK)
    ch.y_axis.spPr = GraphicalProperties(ln=LineProperties(noFill=True))
    ch.x_axis.spPr = GraphicalProperties(ln=LineProperties(solidFill=b.WARM_GRAY, w=6350))
    ch.gapWidth = 60
    ch.height, ch.width = 7.5, 18
    ws.add_chart(ch, "B14")
    ws["B13"].value, ws["B13"].font = "Firewall and Applications are most of the monthly cost", \
        Font(name=b.SANS, sz=11, color=b.NEAR_BLACK)


def lists(ws):
    ws["A1"] = caps("Plan")
    ws["A1"].style = "Azion Header"
    for i, v in enumerate(["Starter", "Business", "Enterprise"], 2):
        ws.cell(i, 1, v).style = "Body"
    ws.column_dimensions["A"].width = 18


def print_setup(ws, title):
    ws.page_setup.orientation = "landscape"
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    font = f'&"{b.MONO},Regular"&8'
    ws.oddHeader.left.text = f"{font}{title}"
    ws.oddFooter.left.text = f"{font}Confidential"
    ws.oddFooter.right.text = f"{font}Page &P of &N"


def main():
    wb = Workbook()
    wb.loaded_theme = b.patch_theme_xml(theme_mod.theme_xml, dark=False).encode("utf-8")
    named_styles(wb)
    ws_about = wb.active
    ws_about.title = "About"
    ws_sum = wb.create_sheet("Summary")
    ws_price = wb.create_sheet("Pricing")
    ws_lists = wb.create_sheet("Lists")
    last = pricing(ws_price)
    summary(ws_sum, last)
    lists(ws_lists)
    about(ws_about, [("Summary", "Monthly cost, budget check and the cost by service"),
                     ("Pricing", "One row per service: volume, unit price and monthly cost"),
                     ("Lists", "The plans the Plan column accepts")])
    for ws in (ws_about, ws_sum, ws_price, ws_lists):
        print_setup(ws, "Acme pricing model")
    wb.properties.title, wb.properties.creator = "Acme pricing model", "Jordan Smith"
    wb.active = 0
    out = b.OUT / "azion-acme-pricing-model-2026-01-07.xlsx"
    wb.save(out)
    print(out)


if __name__ == "__main__":
    main()
