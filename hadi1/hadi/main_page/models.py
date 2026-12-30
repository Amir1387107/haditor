from django.db import models

# Create your models here.


class youtube(models.Model):
    youtube_url = models.CharField(max_length=300, null=True)
    # youtube_title = models.CharField(max_length=200, null=True)


class reviews(models.Model):
    name = models.CharField(max_length=200, null=True)
    image = models.ImageField(upload_to='images/', null=True, blank=True)
    role = models.CharField(max_length=200, null=True)
    text = models.TextField(null=True)
    is_placeholder = models.BooleanField(default=False)

    def __str__(self):
        return self.name
    class Meta:
        verbose_name = 'reviews'
        verbose_name_plural = 'reviews'


class moving_bar(models.Model):
    text = models.CharField(max_length=200, null=True)
    def __str__(self):
        return self.text

    class Meta:
        verbose_name = 'moving_bar'
        verbose_name_plural = 'moving_bars'

class questions(models.Model):
    question_text = models.CharField(max_length=300, null=True)
    question_answer = models.CharField(max_length=800, null=True)
    def __str__(self):
        return self.question_text


class MainPage(models.Model):
    Available = models.CharField(max_length=200, null=True)

    toptext1 = models.CharField(max_length=200, null=True)
    toptext2 = models.CharField(max_length=200, null=True)
    toptext3 = models.CharField(max_length=200, null=True)

    top_review1_client = models.CharField(max_length=200, null=True)
    top_review2_client = models.CharField(max_length=200, null=True)
    top_review1_feedback = models.CharField(max_length=200, null=True)
    top_review2_feedback = models.CharField(max_length=200, null=True)
    top_review1_placeholder = models.CharField(max_length=200, null=True)
    top_review2_placeholder = models.CharField(max_length=200, null=True)
    top_review1_avatar = models.ImageField(upload_to="images/", null=True, blank=True)
    top_review2_avatar = models.ImageField(upload_to="images/", null=True, blank=True)

    top_long_text = models.CharField(max_length=800, null=True)

    works_under_text = models.CharField(max_length=200, null=True)

    About_img = models.ImageField(upload_to='images/', null=True, blank=True)
    About_numberfield1_number = models.CharField(max_length=200, null=True)
    About_numberfield2_number = models.CharField(max_length=200, null=True)
    About_numberfield3_number = models.CharField(max_length=200, null=True)
    About_numberfield1_title = models.CharField(max_length=200, null=True)
    About_numberfield2_title = models.CharField(max_length=200, null=True)
    About_numberfield3_title = models.CharField(max_length=200, null=True)
    About_text_top = models.TextField(null=True)
    About_text_bottom = models.TextField(null=True)

    workstyle1_img = models.ImageField(upload_to='images/', null=True, blank=True)
    workstyle2_img = models.ImageField(upload_to='images/', null=True, blank=True)
    workstyle3_img = models.ImageField(upload_to='images/', null=True, blank=True)
    workstyle4_img = models.ImageField(upload_to='images/', null=True, blank=True)
    workstyle1_title = models.CharField(max_length=200, null=True)
    workstyle2_title = models.CharField(max_length=200, null=True)
    workstyle3_title = models.CharField(max_length=200, null=True)
    workstyle4_title = models.CharField(max_length=200, null=True)
    workstyle1_detail = models.CharField(max_length=200, null=True)
    workstyle2_detail = models.CharField(max_length=200, null=True)
    workstyle3_detail = models.CharField(max_length=200, null=True)
    workstyle4_detail = models.CharField(max_length=200, null=True)


    Reviews_header = models.CharField(max_length=200, null=True)
    Reviews_detail = models.CharField(max_length=200, null=True)

    Reviews_sidebox_toptext = models.CharField(max_length=200, null=True)
    Reviews_sidebox_big_text1 = models.CharField(max_length=200, null=True)
    Reviews_sidebox_big_text2 = models.CharField(max_length=200, null=True)
    Reviews_sidebox_paragraph = models.CharField(max_length=200, null=True)

    Questions_header1 = models.CharField(max_length=200, null=True)
    Questions_header2 = models.CharField(max_length=200, null=True)
    Questions_details = models.CharField(max_length=500, null=True)

    Contact_header1 = models.CharField(max_length=200, null=True)
    Contact_header2 = models.CharField(max_length=200, null=True)

    footer_img = models.ImageField(upload_to='images/', null=True, blank=True)
    footer_paragraph = models.CharField(max_length=500, null=True)







