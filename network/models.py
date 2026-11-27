from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone

class User(AbstractUser):
    followers = models.ManyToManyField("User", related_name="followersx")
    follows = models.ManyToManyField("User", related_name="following")
    bio = models.CharField(100)
    def serialize(self):
            return {
                "id": self.id,
                "user": self.username,
                "followers": [user.id for user in self.followers.all()],
                "follows": [user.id for user in self.follows.all()],
                "bio": self.bio,
                "posts": [post.serialize() for post in Post.objects.order_by("-created").filter(user_id= self.id)]
            }

class Post(models.Model):
    user = models.ForeignKey("User", on_delete=models.CASCADE)
    content = models.CharField()
    created = models.DateTimeField(default=timezone.now)
    likes = models.ManyToManyField("User", related_name="likes")
    def serialize(self):
        return {
            "id": self.id,
            "user": self.user.username,
            "user_id": self.user_id,
            "content": self.content,
            "created": self.created.strftime("%b %d %Y, %I:%M %p"),
            "likes": [user.id for user in self.likes.all()]
        }
