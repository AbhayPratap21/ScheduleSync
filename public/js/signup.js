let email=document.getElementById('email')
let username =document.getElementById('username')
let password=document.getElementById('password')
let Admin=document.getElementById('Admin')
let Teacher=document.getElementById('Teacher')
let selectroll=document.getElementById('selectroll')
const btn = document.getElementById('btn')

btn.addEventListener('click', ()=>{
    let name = username.value;
    let pass= password.value;
    let mail=email.value;
    let selectt=selectroll.value;
    const data ={
        username : name,
        email : mail,
        password : pass,
        select: selectt
    }
     
        fetch('/signup',{
            method : 'POST',
            headers :{
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        })
    .then ( res => res.json())
    .then(result =>{
        alert(result.message);
        window.location.href='/login';
    })
    .catch(err => console.error('Error:',err));
    
})
