// Função principal: analisa o corpo do e‑mail exibido no Gmail
async function analyzeEmail() {
  try {
    // Seleciona o corpo do e‑mail (classe usada pelo Gmail)
    const emailElement = document.querySelector('.a3s');
    if (!emailElement) return;

    // Pega até 2000 caracteres do corpo do e‑mail (para evitar tamanho excessivo)
    const emailBody = emailElement.innerText.slice(0, 2000);

    // Faz o pedido à API pública hospedada no Render
    const response = await fetch("https://email-defense-system.onrender.com/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        body: emailBody,
        headers: "spf=pass dkim=pass"
      })
    });

    // Tenta ler o resultado como JSON
    const data = await response.json();

    // Remove banners anteriores (evita sobreposição)
    const oldBanner = document.getElementById("email-defense-banner");
    if (oldBanner) oldBanner.remove();

    // Cria o banner de alerta
    const banner = document.createElement("div");
    banner.id = "email-defense-banner";
    banner.style.position = "fixed";
    banner.style.top = "0";
    banner.style.left = "0";
    banner.style.width = "100%";
    banner.style.padding = "10px";
    banner.style.zIndex = "9999";
    banner.style.textAlign = "center";
    banner.style.color = "white";
    banner.style.fontWeight = "bold";

    // Define a cor conforme o veredito
    if (data.veredito === "Malicioso") banner.style.backgroundColor = "#e74c3c";
    else if (data.veredito === "Suspeito") banner.style.backgroundColor = "#f1c40f";
    else banner.style.backgroundColor = "#27ae60";

    // Texto do banner
    banner.innerText = `🔎 ${data.veredito} — Score ${data.score}`;
    document.body.appendChild(banner);

    // Remove o banner após 10 segundos
    setTimeout(() => banner.remove(), 10000);
  } catch (err) {
    console.error("Erro ao contatar a API:", err);
  }
}

// -----------------------------------------------------------
// Observa quando o utilizador muda de e‑mail no Gmail
// -----------------------------------------------------------
let lastUrl = location.href;
new MutationObserver(() => {
  const currentUrl = location.href;
  if (currentUrl !== lastUrl) {
    lastUrl = currentUrl;
    setTimeout(analyzeEmail, 4000); // aguarda 4s para garantir que o e‑mail carregou
  }
}).observe(document, { subtree: true, childList: true });

// Também tenta analisar o primeiro e‑mail aberto
setTimeout(analyzeEmail, 4000);