
        async function logout() {
            const response = await fetch("/api/auth/logout", {
                method: "POST"
            });

            if (response.ok) {
                window.location.href = "login.html";
            }
        }
    
document.querySelector("header button").onclick=logout;