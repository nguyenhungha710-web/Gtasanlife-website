const supabaseClient = window.supabase.createClient(
  "https://ipreuosixfzxfutxujxy.supabase.co/rest/v1/",
  "sb_publishable_XtFYL3KZpOZEI5UZc6mVQw_eleHCm5F"
);
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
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
