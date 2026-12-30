import yt_dlp
from main_page.models import youtube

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
        if link in youtube_links:
            pass
        elif link not in youtube_links:
            # new_link = youtube(youtube_url=link)
            # new_link.save()
            added.append(link)

    return added, youtube_links











# CHANNEL_SHORTS_URL = "https://www.youtube.com/@haditoreditor/shorts"
#
# def get_shorts_links(channel_shorts_url):
#     """Extract all Shorts video URLs from a channel's /shorts tab."""
#     ydl_opts = {
#         'quiet': True,
#         'extract_flat': True,       # Only get the list, not full metadata
#         'skip_download': True,
#     }
#
#     with yt_dlp.YoutubeDL(ydl_opts) as ydl:
#         try:
#             result = ydl.extract_info(channel_shorts_url, download=False)
#             shorts_links = []
#             for entry in result.get('entries', []) or []:
#                 if not entry:
#                     continue
#                 video_id = entry.get('id')
#                 if video_id:
#                     shorts_links.append(f"https://www.youtube.com/shorts/{video_id}")
#             return shorts_links
#         except Exception as e:
#             print(f"Error: {e}")
#             return []
#
# if __name__ == "__main__":
#     links = get_shorts_links(CHANNEL_SHORTS_URL)
#     print(f"\nFound {len(links)} Shorts:\n")
#     for link in links:
#         print(link)