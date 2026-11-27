
from django.urls import path

from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("login", views.login_view, name="login"),
    path("logout", views.logout_view, name="logout"),
    path("register", views.register, name="register"),
    path("users/<int:user_id>", views.user, name="user"),
    path("following", views.index, name="followed"),

    # API 
    path("posts", views.new, name="new"),
    path("posts/<str:link>", views.link, name="link"),
    path("user/<int:user_id>", views.users, name="users")
]
