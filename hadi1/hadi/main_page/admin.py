from cProfile import Profile

from django.contrib import admin

from main_page.models import *
# Register your models here.

class Bar(admin.ModelAdmin):
    # list_editable = ['text']
    pass


admin.site.register(reviews)
admin.site.register(questions)
admin.site.register(moving_bar, Bar)
admin.site.register(MainPage)
admin.site.register(youtube)
