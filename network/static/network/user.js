document.addEventListener('DOMContentLoaded', ()=>{
    document.getElementById('follow').addEventListener('click', ()=> follow(userx))
    document.getElementById('edit').addEventListener('click', ()=>edit(currentUser))

})


// handle follow
const follow = (id)=>{
    // update follow button and number
    document.getElementById('follow').textContent = document.getElementById('follow').textContent.trim() === "Follow" ? "Unfollow" : "Follow";
    
    if (document.getElementById('follow').textContent.trim() === "Follow"){
        document.querySelector('#followers').textContent = Number(document.querySelector('#followers').textContent) - 1
    }else{
        document.querySelector('#followers').textContent = Number(document.querySelector('#followers').textContent) + 1
    }
    // update followers
    fetch('/user/'+id, {
    method: 'PUT',
    headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': getCookie('csrftoken')
    },
    body: JSON.stringify({
       
        followers: currentUser
        
    })
    })
}