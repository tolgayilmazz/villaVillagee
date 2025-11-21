const nameInput = document.querySelector('#name');
const surnameInput = document.querySelector('#surname');
const emailInput = document.querySelector('#email');
const phoneInput = document.querySelector('#phone');
const tcknInput = document.querySelector('#tckn');
const addButton = document.querySelector('#addButton');
const decrementButton = document.querySelector('#decrementButton');
const guestCountInput = document.querySelector('#guests');
const checkinInput = document.querySelector('#checkin');
const checkoutInput = document.querySelector('#checkout');
const checkbox1 = document.querySelector('#reservationCheckbox1');
const checkbox2 = document.querySelector('#reservationCheckbox2');
const checkbox3 = document.querySelector('#reservationCheckbox3');
const bookButton = document.querySelector('#book-button');


let c1 = checkbox1.checked;
let c2 = checkbox2.checked;
let c3 = checkbox3.checked;
checkbox1.addEventListener("change", (e) => {
    c1 = e.target.checked;
    if (!c1) alert("Kullanım Şartlarını kabul etmeniz gerekmektedir!");
});
checkbox2.addEventListener("change", (e) => {
    c2 = e.target.checked;
    if (!c2) alert("Kullanım Şartlarını kabul etmeniz gerekmektedir!");
});
checkbox3.addEventListener("change", (e) => {
    c3 = e.target.checked;
    if (!c3) alert("Kullanım Şartlarını kabul etmeniz gerekmektedir!");
});

async function LoggedIn() {
    const token = localStorage.getItem("supabase_token");
    if (!token) {
        return false;
    }
    else {
        return true;
    }
}

(async function GetUserData() {
    try {
        // 1) Token'ı doğru çektiğinden emin ol
        // localStorage’a access_token'ı direkt kaydettiysen:
        let token = localStorage.getItem("supabase_token");

        // Eğer localStorage'a supabase session JSON olarak kaydettiysen ŞÖYLE çek:
        // const sess = JSON.parse(localStorage.getItem("supabase_token") || "{}");
        // let token = sess.access_token;

        if (!token) return; // login değilse çık

        // 2) GET isteğinde Content-Type GÖNDERME; preflight tetiklemeye gerek yok
        const res = await fetch("http://localhost:8080/api/users/me", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`, // Mutlaka Bearer prefix
            },
            // credentials: "include" // cookie gerekiyorsa aç
        });

        // 3) Debug amaçlı ham yanıtı al
        const ct = res.headers.get("content-type") || "";
        const raw = await res.text(); // önce metin olarak çek

        if (!res.ok) {
            console.error("ME error:", res.status, raw);
            throw new Error(`/me HTTP ${res.status}`);
        }

        // 4) Sadece gerçekten JSON ise parse et
        const data = ct.includes("application/json") && raw ? JSON.parse(raw) : null;
        if (!data) throw new Error("Beklenen JSON gelmedi.");

        const um = data.userMetadata || {};
        // 5) Inputları doldur
        nameInput.value = um.firstName ?? "";
        surnameInput.value = um.lastName ?? "";
        emailInput.value = data.email ?? "";
        phoneInput.value = um.phoneNumber ?? "";

    } catch (err) {
        console.error("GetUserData fail:", err);
    }
})();


async function CheckDatesValidity() {
    const checkinDate = new Date(checkinInput.value);
    const checkoutDate = new Date(checkoutInput.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(checkinDate) || isNaN(checkoutDate)) {
        alert("Lütfen geçerli giriş ve çıkış tarihleri giriniz.");
        return false;
    }
    if (checkinDate < today) {
        alert("Giriş tarihi bugünden önce olamaz.");
        return false;
    }
    if (checkoutDate <= checkinDate) {
        alert("Çıkış tarihi giriş tarihinden sonra olmalıdır.");
        return false;
    }
    return true;
}

async function RequiredFieldsFilled() {
    if (nameInput.value.trim() === "" || surnameInput.value.trim() === "" || emailInput.value.trim() === "" ||
        phoneInput.value.trim() === "" || checkinInput.value.trim() === "" || checkoutInput.value.trim() === "") {
        alert("Lütfen tüm gerekli alanları doldurunuz.");
        return false;
    }
    else {
        return true;
    }
}

async function bookReservation(payload) {
    const token = localStorage.getItem("supabase_token");
    const response = await fetch("http://localhost:8080/api/reservations", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error(`Rezervasyon başarısız: ${response.status} ${response.statusText}`);
    return response.json();
}


async function HandleBooking(e) {
    e.preventDefault();

    if (c1 === false || c2 === false || c3 === false) {
        alert("Kullanım Şartlarını kabul etmeniz gerekmektedir!");
        return;
    }
    const datesValid = await CheckDatesValidity();
    if (!datesValid) return;

    const allFieldsFilled = await RequiredFieldsFilled();
    if (!allFieldsFilled) return;

    const payload = {
        firstName: nameInput.value.trim(),
        lastName: surnameInput.value.trim(),
        email: emailInput.value.trim(),
        phoneNumber: phoneInput.value.trim(),
        tcKimlikNo: tcknInput.value.trim(),
        checkIn: checkinInput.value,
        checkOut: checkoutInput.value,
        propertyId: 1,
    };
    try {
        const data = await bookReservation(payload);
        console.log("Rezervasyon başarılı:", data);
        alert("Rezervasyon başarılı!");
    } catch (err) {
        console.error(err);
        alert("Bir hata oluştu: " + err.message);
    }
}

bookButton.addEventListener('click', HandleBooking);

function addGuests(e) {
    e.preventDefault();
    let currentCount = parseInt(guestCountInput.value);
    if (currentCount === 12) {
        return;
    }
    else {
        currentCount = currentCount + 1;
        guestCountInput.value = currentCount;
    }
}

function decrementGuests(e) {
    e.preventDefault();
    let currentCount = parseInt(guestCountInput.value);
    if (currentCount > 1) {
        guestCountInput.value = currentCount - 1;
    }
}



addButton.addEventListener('click', addGuests);
decrementButton.addEventListener('click', decrementGuests);