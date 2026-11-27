document.addEventListener('DOMContentLoaded', ()=>{

document.getElementById('post_form').addEventListener('submit', postForm);

// show page based on the URL
url = window.location.href

if (url.includes("/following")) {
    currentLink = "followed";
}
showPosts(currentLink, currentPage);

})
// by default show all posts page
let currentLink = "all";
// handle post form button
const inableButton = ()=>{
    const empty = document.getElementById('content').value.trim() === "";
    document.getElementById('post_btn').disabled = empty 

}
// create new post
const postForm = (event)=>{
    // prevent reload
    event.preventDefault();

    //send info to the server
    fetch(
        '/posts', {
        method: 'POST',
            headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': getCookie('csrftoken')
        },
        body: JSON.stringify({
            content: document.querySelector('#content').value,
            })
        })
        .then(response => response.json())
        .then(result => {
            // show result
            showPosts('all', 1);
        if (result.error){
        document.querySelector('#error').style.display = 'block';
        document.querySelector('#error').textContent = result.error
      }
      else {
        document.querySelector('#message').style.display = 'block';
        document.querySelector('#message').textContent = result.message
      }
        }
        )
}
// load posts
const showPosts = (link, page)=>{
    currentPage = page;
    // handle post form button
    document.getElementById('post_btn').disabled = true;
    document.getElementById('content').addEventListener('input', inableButton);
    // refrech all
    const container = document.querySelector('#all_posts');
    container.textContent = '';
    document.querySelector('#content').value = "";
    // get posts data
    fetch(`/posts/${link}?page=${page}` , { cache: 'no-store' })
    .then(response => response.json())
    .then(posts => {
        // append to posts
        posts.data.forEach(post => {
              const element = document.createElement('div');
              element.innerHTML = `<h4><a href="/users/${post.user_id}">${post.user}</a></h4> 
                <p id="${post.id}">${post.content}</p> 
                <p>${post.created}</p>
                <p  onclick="like('${post.id}')"><span class="like" id="symbol${post.id}">${post.likes.includes(Number(currentUser))?"🎔":"♡"}</span><span id="likes${post.id}">${post.likes.length}</span></p>`;
              document.querySelector('#all_posts').append(element);
              // add edit button
                if (post.user_id==currentUser){
                const btn = document.createElement('button');
                btn.textContent = "Edit";
                btn.addEventListener('click',()=> {
                    btn.blur();
                    btn.style.display = 'none';
                    edit(post.id)});
                element.append(btn);
              
        }});
        // add paginator
        renderPagination(posts)
        });{
        }
        
}

let currentPage = 1;
const perPage = 10;
// handle pagination
function renderPagination(meta) {
    // add pagination HTML
    const nav = document.querySelector('.pagination');
    nav.innerHTML = `
        <ul class="pagination justify-content-center">
            <li class="page-item ${meta.has_previous ? '' : 'disabled'}">
                <a class="page-link" ${meta.has_previous ? '' : 'tabindex="-1" aria-disabled="true"'} data-page="${meta.page - 1}">Previous</a>
            </li>
            <li class="page-item">
                <a class="page-link">Page ${meta.page} of ${meta.total_pages}</a>
            </li>
            <li class="page-item ${meta.has_next ? '' : 'disabled'}">
                <a class="page-link" ${meta.has_next ? '' : 'tabindex="-1" aria-disabled="true"'} data-page="${meta.page + 1}">Next</a>
            </li>
        </ul>
    `;

    // Attach click handlers
    nav.querySelectorAll('[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = parseInt(link.dataset.page);
            if (page >= 1 && page <= meta.total_pages) {
                showPosts(currentLink, page);
            }
        });
    });
}   




