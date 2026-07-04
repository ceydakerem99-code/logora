#!/usr/bin/env python3
"""Build splash assets from app-icon.png and transparent splash-logo.png."""
from __future__ import annotations

import colorsys
import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
APP_ICON = ASSETS / "app-icon.png"
SPLASH_LOGO = ASSETS / "splash-logo.png"
IOS_SPLASH = ROOT / "ios/Logora/Images.xcassets/SplashScreen.imageset/image.png"
IOS_BG = ROOT / "ios/Logora/Images.xcassets/SplashScreenBackground.imageset/image.png"

SPLASH_SIZE = (1284, 2778)
LOGO_DISPLAY_WIDTH = 520
GRADIENT_STOPS = ("#A78BFA", "#7C3AED", "#5B21B6", "#4C1D95")


def hex_to_rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def trim_white(img: Image.Image, threshold: int = 250) -> Image.Image:
    rgb = img.convert("RGB")
    pixels = rgb.load()
    w, h = rgb.size
    min_x, min_y, max_x, max_y = w, h, 0, 0
    for y in range(h):
        for x in range(w):
            r, g, b = pixels[x, y]
            if r < threshold or g < threshold or b < threshold:
                min_x = min(min_x, x)
                min_y = min(min_y, y)
                max_x = max(max_x, x)
                max_y = max(max_y, y)
    if max_x < min_x:
        raise ValueError("app-icon.png appears to be entirely white")
    return rgb.crop((min_x, min_y, max_x + 1, max_y + 1))


def is_icon_background(r: int, g: int, b: int) -> bool:
    h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
    hue = h * 360
    return 205 <= hue <= 292 and s > 0.1 and v > 0.18


def is_teal_pixel(r: int, g: int, b: int) -> bool:
    return g > 110 and b > 110 and r < 140 and (g + b) > (r * 2.1)


def is_white_pixel(r: int, g: int, b: int) -> bool:
    return r > 200 and g > 200 and b > 200


def is_logo_pixel(r: int, g: int, b: int) -> bool:
    return is_white_pixel(r, g, b) or is_teal_pixel(r, g, b)


def extract_splash_logo(icon: Image.Image) -> Image.Image:
    """Remove the baked purple rounded-square icon background."""
    cropped = trim_white(icon).convert("RGBA")
    pixels = cropped.load()
    w, h = cropped.size
    cx, cy = w / 2, h / 2
    radius_limit = min(w, h) * 0.47
    cleaned = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cleaned_pixels = cleaned.load()

    for y in range(h):
        for x in range(w):
            r, g, b, _ = pixels[x, y]
            if is_icon_background(r, g, b):
                continue
            distance = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
            if is_teal_pixel(r, g, b) or (
                is_white_pixel(r, g, b) and distance <= radius_limit
            ):
                cleaned_pixels[x, y] = (r, g, b, 255)

    bbox = cleaned.getbbox()
    if not bbox:
        raise ValueError("Could not extract splash logo from app-icon.png")
    return cleaned.crop(bbox)


def trim_transparent(img: Image.Image) -> Image.Image:
    bbox = img.getbbox()
    if not bbox:
        return img
    return img.crop(bbox)


def make_gradient(size: tuple[int, int], stops: tuple[str, ...]) -> Image.Image:
    width, height = size
    colors = [hex_to_rgb(stop) for stop in stops]
    gradient = Image.new("RGB", (1, height))
    pixels = gradient.load()
    last = len(colors) - 1
    for y in range(height):
        pos = y / max(height - 1, 1)
        scaled = pos * last
        idx = min(int(scaled), last - 1)
        t = scaled - idx
        c1, c2 = colors[idx], colors[idx + 1]
        pixels[0, y] = tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))
    return gradient.resize((width, height), Image.Resampling.BILINEAR)


def composite_splash(logo: Image.Image) -> Image.Image:
    aspect = logo.height / logo.width
    logo_size = (LOGO_DISPLAY_WIDTH, max(1, int(LOGO_DISPLAY_WIDTH * aspect)))
    logo = logo.resize(logo_size, Image.Resampling.LANCZOS)

    background = make_gradient(SPLASH_SIZE, GRADIENT_STOPS)
    x = (SPLASH_SIZE[0] - logo.width) // 2
    y = (SPLASH_SIZE[1] - logo.height) // 2
    background.paste(logo, (x, y), logo)
    return background


def ensure_app_icon() -> None:
    legacy = ASSETS / "icon.png"
    if not APP_ICON.exists():
        if legacy.exists():
            shutil.copy2(legacy, APP_ICON)
        else:
            raise FileNotFoundError("Missing assets/app-icon.png")


def main() -> None:
    ensure_app_icon()

    if SPLASH_LOGO.exists():
        splash_logo = trim_transparent(Image.open(SPLASH_LOGO).convert("RGBA"))
    else:
        icon = Image.open(APP_ICON)
        splash_logo = trim_transparent(extract_splash_logo(icon))
        splash_logo.save(SPLASH_LOGO, format="PNG", optimize=True)

    native_logo = splash_logo.resize(
        (LOGO_DISPLAY_WIDTH, max(1, int(LOGO_DISPLAY_WIDTH * splash_logo.height / splash_logo.width))),
        Image.Resampling.LANCZOS,
    )
    native_logo.save(IOS_SPLASH, format="PNG", optimize=True)

    make_gradient(SPLASH_SIZE, GRADIENT_STOPS).save(IOS_BG, optimize=True)

    composite_splash(splash_logo).save(ASSETS / "splash.png", optimize=True)

    print(f"Wrote {APP_ICON} (app icon source)")
    print(f"Wrote {SPLASH_LOGO} ({splash_logo.width}x{splash_logo.height}, transparent)")
    print(f"Wrote {IOS_SPLASH} (native centered logo)")
    print(f"Wrote {IOS_BG} (native gradient background)")
    print(f"Wrote {ASSETS / 'splash.png'} (preview composite)")


if __name__ == "__main__":
    main()
