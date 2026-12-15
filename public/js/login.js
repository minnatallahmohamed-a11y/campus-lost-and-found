
        document.getElementById("loginForm").addEventListener("submit", async function(e) {
            e.preventDefault();

            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;

            const message = document.getElementById("message");

            try {
                const response = await fetch("/api/auth/login", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                message.textContent = data.message;
                message.style.color = response.ok ? "green" : "red";

                if (response.ok) {
                    setTimeout(() => {
                        window.location.href = "/dashboard.html";
                    }, 1000);
                }
                

            } catch (error) {
                message.textContent = "Server connection failed.";
                message.style.color = "red";
            }
        });
    