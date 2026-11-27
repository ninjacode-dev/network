import json
from django.contrib.auth import authenticate, login, logout
from django.db import IntegrityError
from django.http import HttpResponse, HttpResponseRedirect
from django.shortcuts import render
from django.urls import reverse
from django.http import JsonResponse
from django.contrib.auth.decorators import login_required
from django.core.paginator import Paginator



from .models import User, Post


def index(request):
    return render(request, "network/index.html")


@login_required
def new(request):
    # request must be via post
    if request.method != "POST":
        return JsonResponse({"error": "POST request required."}, status=400)
    # get post content
    else:
        data = json.loads(request.body)
        content = data.get("content", "")
        # post to database
        post = Post(user=request.user, content=content)
        post.save()
        # return response 
        return JsonResponse({"message": "Posted successfully."}, status=201)


def link(request, link):
    # update post
    if request.method == "PUT":
        post = Post.objects.get(id=link)
        data = json.loads(request.body)
        # edit content
        if data.get("content") is not None:
            post.content = data["content"]
        elif data.get("likes") is not None:
            # handle unlike
            if post.likes.filter(id=request.user.id).exists():
                post.likes.remove(data["likes"])
            # else like
            else:   
                post.likes.add(data["likes"])
        post.save()

    # return all posts page
    if link == "all":
        posts = Post.objects.all()
    # return following page
    elif link == "followed":
        posts = Post.objects.filter(user__in= User.objects.get(id=request.user.id).follows.all())
    # return post page
    else:
        try:
            post = Post.objects.get(id= link)
            return JsonResponse(post.serialize())
        
        except Exception:
            return JsonResponse({
                "error": f"Post with id {link} does not exist."
            }, status=400)
    
    # handle pagination
    posts = posts.order_by("-created").all()
    p = Paginator(posts, 10)
    page_number = request.GET.get('page')
    posts = p.get_page(page_number)
    data = [post.serialize() for post in posts]

    return JsonResponse({
        'data': data,
        'page': posts.number,
        'total_pages': p.num_pages,
        'has_next': posts.has_next(),
        'has_previous': posts.has_previous(),
    })


def user(request, user_id):
    # handle pagination
    user = User.objects.get(id= user_id).serialize()
    p = Paginator(user["posts"], 10)
    page_number = request.GET.get('page')
    posts = p.get_page(page_number)

    # return user info
    return render(request, "network/user.html",{
        "userx": user,
        "posts": posts
    })

def users(request, user_id):
    # get user and current user
    user = User.objects.get(id=user_id)
    admin = User.objects.get(id=request.user.id)
    
    if request.method == "GET":
        return JsonResponse(user.serialize())

    # Update whether user is followed 
    elif request.method == "PUT":
        data = json.loads(request.body)
        if data.get("followers") is not None:
            # if the user is followed unfollow
            if user.followers.filter(id=request.user.id).exists():
                user.followers.remove(data["followers"])
                admin.follows.remove(user_id)
            # else follow
            else:   
                user.followers.add(data["followers"])
                admin.follows.add(user_id)
            user.save()
            admin.save()
        return HttpResponse(status=204)

    

def login_view(request):
    if request.method == "POST":

        # Attempt to sign user in
        username = request.POST["username"]
        password = request.POST["password"]
        user = authenticate(request, username=username, password=password)

        # Check if authentication successful
        if user is not None:
            login(request, user)
            return HttpResponseRedirect(reverse("index"))
        else:
            return render(request, "network/login.html", {
                "message": "Invalid username and/or password."
            })
    else:
        return render(request, "network/login.html")


def logout_view(request):
    logout(request)
    return HttpResponseRedirect(reverse("index"))


def register(request):
    if request.method == "POST":
        username = request.POST["username"]
        email = request.POST["email"]
        bio = request.POST["bio"]

        # Ensure password matches confirmation
        password = request.POST["password"]
        confirmation = request.POST["confirmation"]
        if password != confirmation:
            return render(request, "network/register.html", {
                "message": "Passwords must match."
            })

        # Attempt to create new user
        try:
            user = User.objects.create_user(username, email, password)
            user.bio = bio
            user.save()
        except IntegrityError:
            return render(request, "network/register.html", {
                "message": "Username already taken."
            })
        login(request, user)
        return HttpResponseRedirect(reverse("index"))
    else:
        return render(request, "network/register.html")


