export async function fetchEmails(accessToken: string, max = 15) {
  try {
    const listRes = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${max}&q=label:inbox`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    if (!listRes.ok) {
      const errorData = await listRes.json();
      throw new Error(`Gmail API error: ${errorData.error?.message || listRes.statusText}`);
    }

    const listData = await listRes.json();
    const messages = listData.messages || [];

    if (messages.length === 0) {
      return [];
    }

    const results = await Promise.all(
      messages.map(async (msg: any) => {
        try {
          const r = await fetch(
            `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=full`,
            { headers: { Authorization: `Bearer ${accessToken}` } }
          );

          if (!r.ok) {
            console.error(`Failed to fetch message ${msg.id}:`, r.statusText);
            return null; // Skip this message
          }

          const data = await r.json();
          const headers = data.payload?.headers || [];
          const get = (n: string) => headers.find((h: any) => h.name === n)?.value || "";

          // Extract body from payload
          let body = "";
          if (data.payload?.body?.data) {
            body = Buffer.from(data.payload.body.data, 'base64').toString('utf-8');
          } else if (data.payload?.parts) {
            // For multipart emails, get the text part
            const textPart = data.payload.parts.find((part: any) => part.mimeType === 'text/plain');
            if (textPart?.body?.data) {
              body = Buffer.from(textPart.body.data, 'base64').toString('utf-8');
            }
          }

          return {
            id: msg.id,
            snippet: data.snippet || "",
            body: body,
            from: get("From"),
            subject: get("Subject"),
            date: get("Date"),
          };
        } catch (error) {
          console.error(`Error fetching message ${msg.id}:`, error);
          return null; // Skip this message
        }
      })
    );

    // Filter out null results
    return results.filter(msg => msg !== null);
  } catch (error) {
    console.error("Error in fetchEmails:", error);
    throw error;
  }
}
