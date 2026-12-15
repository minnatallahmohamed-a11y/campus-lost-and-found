
        async function logout() {
            const response = await fetch("/api/auth/logout", {
                method: "POST", headers: {"Content-Type":"application/json"},body:"{}"
            });

            if (response.ok) {
                window.location.href = "login.html";
            }
        }
    
document.querySelector("header button").onclick=logout;