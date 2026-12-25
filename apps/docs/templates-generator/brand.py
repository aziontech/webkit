from pathlib import Path

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
OUT = ROOT / "out"
OUT.mkdir(exist_ok=True)

BLACK = "0A0A0C"
NEAR_BLACK = "121212"
MID_GRAY = "6F6F6F"
WARM_GRAY = "CBC7C8"
LIGHT_GRAY = "F4F0F2"
ORANGE = "F3652B"
DEEP_ORANGE = "CB4D17"
LAVENDER = "B8B5FF"
DARK_LAVENDER = "2E2A3E"
WHITE = "FFFFFF"

SANS = "Rubik"
SANS_LIGHT = "Rubik Light"
SANS_MEDIUM = "Rubik Medium"
MONO = "Roboto Mono"
MONO_MEDIUM = "Roboto Mono Medium"
LEGAL = "Georgia"

LOGO_DEFAULT = ASSETS / "azion-logo-default-orange.png"
LOGO_TAGLINE = ASSETS / "azion-logo-tagline-orange-on-dark.png"

LOGO_RATIO = {"default": 90 / 18, "tagline": 333 / 18}


def theme_colors(dark: bool) -> dict:
    if dark:
        return {
            "dk1": BLACK, "lt1": LIGHT_GRAY, "dk2": DARK_LAVENDER, "lt2": WARM_GRAY,
            "accent1": ORANGE, "accent2": LAVENDER, "accent3": LIGHT_GRAY,
            "accent4": MID_GRAY, "accent5": DEEP_ORANGE, "accent6": NEAR_BLACK,
            "hlink": LAVENDER, "folHlink": LAVENDER,
        }
    return {
        "dk1": NEAR_BLACK, "lt1": WHITE, "dk2": DARK_LAVENDER, "lt2": LIGHT_GRAY,
        "accent1": ORANGE, "accent2": NEAR_BLACK, "accent3": MID_GRAY,
        "accent4": WARM_GRAY, "accent5": DEEP_ORANGE, "accent6": DARK_LAVENDER,
        "hlink": NEAR_BLACK, "folHlink": NEAR_BLACK,
    }


def patch_theme_xml(xml: str, dark: bool, name: str = "Azion") -> str:
    import re

    colors = theme_colors(dark)
    for slot, hexv in colors.items():
        xml = re.sub(
            rf"(<a:{slot}>)(.*?)(</a:{slot}>)",
            rf'\g<1><a:srgbClr val="{hexv}"/>\g<3>',
            xml,
            count=1,
            flags=re.S,
        )
    xml = re.sub(r'(<a:clrScheme name=")[^"]*', rf"\g<1>{name}", xml, count=1)
    xml = re.sub(r'(<a:fontScheme name=")[^"]*', rf"\g<1>{name}", xml, count=1)
    xml = re.sub(r'(<a:majorFont>\s*<a:latin typeface=")[^"]*', rf"\g<1>{SANS}", xml, count=1)
    xml = re.sub(r'(<a:minorFont>\s*<a:latin typeface=")[^"]*', rf"\g<1>{SANS}", xml, count=1)
    return xml
