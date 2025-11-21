const emailInputt = document.querySelector('#email-login-page');
const passwordInputt = document.querySelector('#password-login-page');
const LoginButton = document.querySelector('#bookk-login-button');

async function loginwithSupaBase(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({email : email, password : password});

    if (error) {
        throw new Error(error.message);
    }

    return data;
}

async function handleLogin(e) {
    e.preventDefault();

    const payload = {
        email: emailInputt.value.trim(),
        password: passwordInputt.value.trim()
    };

    try {
        const data = await loginwithSupaBase(payload.email, payload.password);
        console.log("SupaBase login başarılı:", data);

        const token = data.session?.access_token;
        if (token) {
            localStorage.setItem('supabase_token', token);
        }else {
            throw new Error("Oturum Bilgisi Alınamadı!");
        }

        alert("Login başarılı!");

    } catch (err) {
        console.error(err);
        alert("Bir hata oluştu: " + err.message);
    }finally {
        emailInputt.value = "";
        passwordInputt.value = "";
    }
}

LoginButton.addEventListener("click", handleLogin);