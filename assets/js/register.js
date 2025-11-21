const nameInput = document.querySelector('#name-register-page');
const surnameInput = document.querySelector('#surname-register-page');
const emailInput = document.querySelector('#email-register-page');
const phoneInput = document.querySelector('#phone-register-page');
const passwordInput = document.querySelector('#password-register-page');
const passwordInputAgain = document.querySelector('#password-again-register-page');
const AcceptCheckBox = document.querySelector('#accept-policy');
const RegisterButton = document.querySelector('#book-register-button');

let v = false;
let c = AcceptCheckBox.checked;

function validatePassword() {
    if (passwordInput.value.trim() === passwordInputAgain.value.trim()) {
        v = true;
    } else {
        alert("Şifreler uyuşmuyor!");
        v = false;
    }
}

AcceptCheckBox.addEventListener("change", (e) => {
    c = e.target.checked;
    if (!c) alert("Kullanım Şartlarını kabul etmeniz gerekmektedir!");
});

async function registerWithSupabase(payload){
    const {data, error} = await supabase.auth.signUp({
        email: payload.email,
        password: payload.password,
        options: {
            data: {                      
                firstName: payload.firstname,
                lastName: payload.lastname,
                phoneNumber: payload.phone
            },
        },
    });
    if (error) {
        throw new Error(error.message);
    }
    return data;
}

async function registerTotal(e) {
    e.preventDefault();
    validatePassword();
    if (!v) return;

    if (!c) {
        alert("Kullanım Şartlarını kabul etmeniz gerekmektedir!");
        return;
    }

    const payload = {
        firstname: nameInput.value.trim(),
        lastname: surnameInput.value.trim(),
        email: emailInput.value.trim(),
        password: passwordInput.value.trim(),
        phone: phoneInput.value.trim()
    };

    try {
        const data = await registerWithSupabase(payload);
        console.log("Kayıt başarılı:", data);

        const token = data.session?.access_token;
        if (token) {
            localStorage.setItem('authToken', token);
            alert("Kayıt başarılı!");
        }else {
            alert("Kayıt başarılı! Lütfen e-postanı doğrula.");
        }
    } catch (err) {
        console.error(err);
        alert("Bir hata oluştu: " + err.message);
    }finally {
        nameInput.value = "";
        surnameInput.value = "";
        emailInput.value = "";
        phoneInput.value = "";
        passwordInput.value = "";
        passwordInputAgain.value = "";
        AcceptCheckBox.checked = false;
    }
}

RegisterButton.addEventListener("click", registerTotal);
