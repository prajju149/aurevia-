/*
document.getElementById("contactForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = {
    name: e.target[0].value,
    email: e.target[1].value,
    message: e.target[2].value
  };
  const form = document.getElementById("contactForm");
  if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Thank you! Pilot request received.");
    form.reset();
  });
}
  await fetch("http://localhost:5000/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  alert("Thank you! We'll get back to you.");
});
*/

const form = document.getElementById("contactForm");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
      name: e.target[0].value,
      email: e.target[1].value,
      message: e.target[2].value
    };

    const response = await fetch("http://localhost:5000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (result.success) {
      alert("Thank you! Pilot request submitted.");
      form.reset();
    } else {
      alert("Something went wrong.");
    }
  });
}
