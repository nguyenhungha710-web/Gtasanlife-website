
const supabaseClient = window.supabase.createClient(
  "https://ipreuosixfzxfutxujxy.supabase.co",
  "sb_publishable_XtFYL3KZpOZEI5UZc6mVQw_eleHCm5F"
);

const SITE_URL =
  "https://nguyenhungha710-web.github.io/Gtasanlife-website/";

// MENU ĐIỆN THOẠI
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  document.querySelectorAll(".nav a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

// GIAO DIỆN TÀI KHOẢN
const accountStyle = document.createElement("style");
accountStyle.textContent = `
.account-modal {
  position:fixed; inset:0; z-index:9999;
  background:rgba(0,0,0,.85);
  display:none; align-items:center; justify-content:center;
  padding:20px;
}
.account-box {
  width:100%; max-width:400px;
  background:#17191e; color:white;
  padding:30px; border:1px solid #444;
  position:relative;
}
.account-box h2 { margin:0 0 20px; }
.account-box input {
  display:block; width:100%; box-sizing:border-box;
  padding:13px; margin:12px 0;
  background:#252830; color:white;
  border:1px solid #555;
}
.account-box button {
  padding:12px 18px; cursor:pointer;
  border:0; margin:5px 3px 5px 0;
}
.account-submit { background:#e33434; color:white; }
.account-close { background:#444; color:white; }
.account-message { font-size:14px; margin-top:12px; }
.account-actions { display:flex; gap:8px; align-items:center; }
.account-actions button {
  padding:10px; cursor:pointer;
  background:#252830; color:white;
  border:1px solid #555;
}
@media(max-width:600px) {
  .account-actions { flex-wrap:wrap; }
}
`;
document.head.appendChild(accountStyle);

// TẠO CỬA SỔ
const modal = document.createElement("div");
modal.className = "account-modal";
modal.innerHTML = `
  <div class="account-box">
    <h2 id="accountTitle">ĐĂNG NHẬP</h2>
    <form id="accountForm">
      <input id="accountEmail" type="email"
        placeholder="Email" required autocomplete="email">
      <input id="accountPassword" type="password"
        placeholder="Mật khẩu" required minlength="6"
        autocomplete="current-password">
      <button class="account-submit" type="submit">
        XÁC NHẬN
      </button>
      <button class="account-close" id="closeAccount"
        type="button">ĐÓNG</button>
    </form>
    <p class="account-message" id="accountMessage"></p>
  </div>
`;
document.body.appendChild(modal);

let accountMode = "login";

function openAccount(mode) {
  accountMode = mode;
  document.getElementById("accountTitle").textContent =
    mode === "login" ? "ĐĂNG NHẬP" : "TẠO TÀI KHOẢN";

  document.getElementById("accountMessage").textContent = "";
  document.getElementById("accountPassword").autocomplete =
    mode === "login" ? "current-password" : "new-password";

  modal.style.display = "flex";
}

document.getElementById("loginBtn")?.addEventListener("click", () => {
  openAccount("login");
});

document.getElementById("registerBtn")?.addEventListener("click", () => {
  openAccount("register");
});

document.getElementById("closeAccount").addEventListener("click", () => {
  modal.style.display = "none";
});

// ĐĂNG NHẬP VÀ ĐĂNG KÝ
document.getElementById("accountForm").addEventListener("submit", async e => {
  e.preventDefault();

  const email = document.getElementById("accountEmail").value.trim();
  const password = document.getElementById("accountPassword").value;
  const message = document.getElementById("accountMessage");
  const submitButton = e.submitter;

  message.textContent = "Đang xử lý...";
  if (submitButton) submitButton.disabled = true;

  try {
    let result;

    if (accountMode === "register") {
      result = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: SITE_URL
        }
      });
    } else {
      result = await supabaseClient.auth.signInWithPassword({
        email,
        password
      });
    }

    if (result.error) {
      message.textContent = "Lỗi: " + result.error.message;
      return;
    }

    if (accountMode === "register" && !result.data.session) {
      message.textContent =
        "Đăng ký thành công! Hãy kiểm tra email để xác nhận tài khoản.";
      return;
    }

    message.textContent = "Đăng nhập thành công!";
    modal.style.display = "none";
    updateAccount(result.data.user);

  } catch (error) {
    console.error("Account error:", error);
    message.textContent = "Có lỗi xảy ra: " + error.message;

  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

// HIỂN THỊ TRẠNG THÁI TÀI KHOẢN
function updateAccount(user) {
  const actions = document.querySelector(".account-actions");
  if (!actions) return;

  actions.innerHTML = "";

  if (user) {
    const info = document.createElement("span");
    info.textContent = user.email;
    info.style.color = "white";

    const logout = document.createElement("button");
    logout.textContent = "ĐĂNG XUẤT";

    logout.addEventListener("click", async () => {
      const { error } = await supabaseClient.auth.signOut();

      if (error) {
        alert(error.message);
        return;
      }

      updateAccount(null);
    });

    actions.append(info, logout);

  } else {
    const login = document.createElement("button");
    login.textContent = "ĐĂNG NHẬP";
    login.addEventListener("click", () => openAccount("login"));

    const register = document.createElement("button");
    register.textContent = "ĐĂNG KÝ";
    register.addEventListener("click", () => openAccount("register"));

    actions.append(login, register);
  }
}

// KIỂM TRA PHIÊN ĐĂNG NHẬP
async function checkSession() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error(error);
    return;
  }

  updateAccount(data.session?.user || null);
}

checkSession();

supabaseClient.auth.onAuthStateChange((_event, session) => {
  updateAccount(session?.user || null);
});
