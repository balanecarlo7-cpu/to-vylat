const messageForm = document.getElementById("messageForm");
const visitorMessage = document.getElementById("visitorMessage");
const messageResult = document.getElementById("messageResult");
const messageActions = document.getElementById("messageActions");
const exportActions = document.getElementById("exportActions");
const showMessageButton = document.getElementById("showMessage");
const editMessageButton = document.getElementById("editMessage");
const downloadWordButton = document.getElementById("downloadWord");
const downloadPdfButton = document.getElementById("downloadPdf");
const exportStatus = document.getElementById("exportStatus");
let savedMessage = "";

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function safeFileName() {
  const messageBody = getMessageBody(savedMessage);
  const firstWords = messageBody
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .split("-")
    .slice(0, 4)
    .join("-");
  return `my-message${firstWords ? "-" + firstWords : ""}`;
}

function getDearLine(value) {
  const match = value.match(/^Dear(?:\s+[^,\n]*)?[,\n]/i);
  if (match) {
    return match[0].replace(/\n$/, "").trim();
  }
  return "Dear";
}

function getMessageBody(value) {
  const match = value.match(/^Dear(?:\s+[^,\n]*)?[,\n]\s*/i);
  if (match) {
    return value.slice(match[0].length).trim();
  }
  if (/^Dear\s*$/i.test(value.trim())) {
    return "";
  }
  if (/^Dear\s+/i.test(value)) {
    return value.replace(/^Dear\s+/i, "").trim();
  }
  return value.trim();
}

function downloadBlob(blob, fileName) {
  if (navigator.msSaveOrOpenBlob) {
    navigator.msSaveOrOpenBlob(blob, fileName);
    return;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  window.setTimeout(() => {
    link.remove();
    URL.revokeObjectURL(url);
  }, 60000);
}

function downloadWord() {
  const dearLine = escapeHtml(getDearLine(savedMessage));
  const safeMessage = escapeHtml(getMessageBody(savedMessage)).replace(/\r?\n/g, "<br>");
  const date = new Date().toLocaleDateString();
  const documentHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head><meta charset="utf-8"><title>My Message</title></head>
<body style="margin:0;background:#fff1f4;font-family:Georgia,'Times New Roman',serif;color:#7a2a3f;">
  <table width="100%" cellspacing="0" cellpadding="0" style="background:#fff1f4;">
    <tr><td align="center" style="padding:48px 24px;">
      <table width="620" cellspacing="0" cellpadding="0" style="background:#fffafc;border:2px solid #f6b7c4;">
        <tr><td style="height:16px;background:#c4405f;"></td></tr>
        <tr><td align="center" style="padding:44px 52px 16px;color:#c4405f;font-size:34pt;font-weight:bold;">Your Message</td></tr>
        <tr><td align="left" style="padding:12px 52px 18px;color:#c4405f;font-size:16pt;font-style:italic;">${dearLine}</td></tr>
        <tr><td style="padding:0 52px 44px;font-size:14pt;line-height:1.7;text-align:left;">${safeMessage}</td></tr>
        <tr><td align="right" style="padding:0 52px 36px;color:#c4405f;font-size:10pt;">${escapeHtml(date)}</td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  downloadBlob(
    new Blob(["\ufeff", documentHtml], { type: "application/msword;charset=utf-8" }),
    `${safeFileName()}.doc`
  );
}

function downloadPdf() {
  const heading = document.createElement("h2");
  heading.textContent = "Your Message";
  const dear = document.createElement("p");
  dear.className = "message-dear";
  dear.textContent = getDearLine(savedMessage);
  const message = document.createElement("p");
  message.textContent = getMessageBody(savedMessage);
  messageResult.replaceChildren(heading, dear, message);
  messageResult.hidden = false;
  window.setTimeout(() => window.print(), 100);
  exportStatus.textContent = "In the print dialog, choose Destination: Save as PDF.";
}

messageForm.addEventListener("submit", event => {
  event.preventDefault();
  savedMessage = visitorMessage.value.trim();
  if (!getMessageBody(savedMessage)) {
    visitorMessage.focus();
    return;
  }

  messageForm.hidden = true;
  messageActions.hidden = false;
  exportActions.hidden = false;
  exportStatus.textContent = "";
});

showMessageButton.addEventListener("click", () => {
  if (messageResult.hidden) {
    const heading = document.createElement("h2");
    heading.textContent = "Your message";
    const dear = document.createElement("p");
    dear.className = "message-dear";
    dear.textContent = getDearLine(savedMessage);
    const message = document.createElement("p");
    message.textContent = getMessageBody(savedMessage);
    messageResult.replaceChildren(heading, dear, message);
    messageResult.hidden = false;
    showMessageButton.textContent = "Hide Message";
  } else {
    messageResult.hidden = true;
    showMessageButton.textContent = "Show Message";
  }
});

editMessageButton.addEventListener("click", () => {
  visitorMessage.value = savedMessage;
  messageResult.hidden = true;
  showMessageButton.textContent = "Show Message";
  messageActions.hidden = true;
  exportActions.hidden = true;
  exportStatus.textContent = "";
  messageForm.hidden = false;
  visitorMessage.focus();
});

downloadWordButton.addEventListener("click", () => {
  downloadWord();
  exportStatus.textContent = "Your Word document download has started.";
});
downloadPdfButton.addEventListener("click", downloadPdf);
