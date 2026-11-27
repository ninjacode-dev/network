// handle csrf_token
function getCookie(name) {
const cookie = document.cookie
    .split('; ')
    .find(row => row.startsWith(name + '='));
return cookie ? decodeURIComponent(cookie.split('=')[1]) : null;
}

// handle like button
const like = (id)=>{
    const likes = document.querySelector('#likes'+id);
    const symbol = document.getElementById('symbol'+id);
    // increace or decreace likes and change symbole
    symbol.textContent = symbol.textContent.trim() === "♡" ? "🎔" : "♡";

    if (symbol.textContent.trim() === "♡"){
        likes.textContent = Number(likes.textContent) - 1
    }else{
        likes.textContent = Number(likes.textContent) + 1
    }
    // update likes
    fetch('/posts/'+id, {
    method: 'PUT',
    headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': getCookie('csrftoken')
    },
    body: JSON.stringify({
       
        likes: currentUser
        
    })
    })
}

const savePost = (id, element)=>{
    // update post
    fetch('/posts/'+id, {
    method: 'PUT',
    headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': getCookie('csrftoken')
    },
    body: JSON.stringify({
       
        content: element.value    
    })
    })
    // show original post form
    const p = document.createElement('p');
    p.setAttribute("id", id);
    p.innerHTML = element.value ;
    element.replaceWith(p);
    const post = p.parentElement;
    post.querySelector("button").style.display = "inline";
}
// handle edit
const edit = (post_id)=>{
    // show text area to edit the content
    const post = document.getElementById(post_id);
    const element = document.createElement('textarea');
    element.innerHTML = post.textContent;
    element.setAttribute("autofocus", ''); 
    // show a save button
    const save = document.createElement("button");
    save.innerHTML = "save";
    post.parentElement.append(save);
    post.replaceWith(element);
    // save changes
    save.addEventListener('click',()=> {
        save.remove();
        savePost(post_id, element)});
        
}

