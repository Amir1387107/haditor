from django.shortcuts import render
import yt_dlp
from .models import MainPage, moving_bar, questions, reviews, youtube

def fulltheyouyubelinks(request):
    CHANNEL_SHORTS_URL = "https://www.youtube.com/@haditoreditor/shorts"

    def get_shorts_links(channel_shorts_url):
        """Extract all Shorts video URLs from a channel's /shorts tab."""
        ydl_opts = {
            'quiet': True,
            'extract_flat': True,  # Only get the list, not full metadata
            'skip_download': True,
        }

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            try:
                result = ydl.extract_info(channel_shorts_url, download=False)
                shorts_links = []
                for entry in result.get('entries', []) or []:
                    if not entry:
                        continue
                    video_id = entry.get('id')
                    if video_id:
                        shorts_links.append(f"https://www.youtube.com/shorts/{video_id}")
                return shorts_links
            except Exception as e:
                # print(f"Error: {e}")
                return []

    youtube_links_new = get_shorts_links(CHANNEL_SHORTS_URL)
    youtube_links = youtube.objects.all().order_by("pk")
    added = []


    for link in youtube_links_new:
        if youtube_links.filter(youtube_url=link).exists():
            pass
        else:
            new_link = youtube(youtube_url=link)
            new_link.save()
            added.append(link)

    return render(request, "upload.html", {"added": added})



def _image_url(image):
    return image.url if image else ""


def index(request):
    main_page = MainPage.objects.order_by("pk").first()

    videos = [
        {"url": url.strip(),
         'aria_label': ''}
        for url in youtube.objects.order_by("pk").values_list("youtube_url", flat=True)
        if url and url.strip()
    ]

    review_items = [
        {
            "name": review.name or "",
            "role": review.role or "",
            "text": review.text or "",
            "avatar": _image_url(review.image),
            "placeholder": review.is_placeholder,
        }
        for review in reviews.objects.order_by("pk")
    ]

    hero_comments = []
    if main_page:
        hero_comments = [
            {
                "name": main_page.top_review1_client or "",
                "text": main_page.top_review1_feedback or "",
                "avatar": _image_url(main_page.top_review1_avatar),
                "placeholder": main_page.top_review1_placeholder or "",
            },
            {
                "name": main_page.top_review2_client or "",
                "text": main_page.top_review2_feedback or "",
                "avatar": _image_url(main_page.top_review2_avatar),
                "placeholder": main_page.top_review2_placeholder or "",
            },
        ]

    context = {
        "main_page": main_page,
        "questions": questions.objects.all(),
        "bar": moving_bar.objects.all(),
        "all_reviews": reviews.objects.all(),
        "site_content": {
            "videos": videos,
            "reviews": review_items,
            "heroComments": hero_comments,
        },
    }
    return render(request, "index.html", context)
