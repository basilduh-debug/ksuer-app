// Sends emails. For now there's no real email service (they cost money),
// so in development the email is printed in the server terminal instead.
// Later we swap the transport for a real provider without touching callers.

function consoleTransport({ to, subject, text }) {
  console.log(`\n--- Email (not really sent) ---\nTo: ${to}\nSubject: ${subject}\n\n${text}\n-------------------------------\n`)
}

let transport = consoleTransport

export async function sendEmail(message) {
  if (process.env.NODE_ENV === 'production' && transport === consoleTransport) {
    // Never print private links into production logs.
    throw new Error('No email service configured for production')
  }
  await transport(message)
}

// Lets tests capture emails instead of printing them.
export function setEmailTransport(fn) {
  transport = fn ?? consoleTransport
}
