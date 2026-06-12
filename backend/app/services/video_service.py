from playwright.sync_api import sync_playwright
import os
from pathlib import Path


def record_video(url):

    os.makedirs(
        "videos",
        exist_ok=True
    )

    with sync_playwright() as p:

        browser = p.chromium.launch(
            headless=True
        )

        context = browser.new_context(
            viewport={
                "width": 1440,
                "height": 900
            },
            record_video_dir="videos"
        )

        page = context.new_page()

        page.goto(
            url,
            wait_until="networkidle",
            timeout=60000
        )

        page.wait_for_timeout(8000)

        video = page.video

        context.close()

        video_path = video.path()

        browser.close()

    filename = Path(
        video_path
    ).name

    return {
        "url": url,

        "video_file":
            filename,

        "video_path":
            f"http://localhost:8000/videos/{filename}",

        "status":
            "recorded"
    }