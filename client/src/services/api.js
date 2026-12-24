const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5124/api'
);

async function handleResponse(response) {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function fetchNotes() {
  const response = await fetch(`${API_BASE_URL}/notes`);
  return handleResponse(response);
}

export async function createNote(content) {
  const response = await fetch(`${API_BASE_URL}/notes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ content }),
  });

  return handleResponse(response);
}

export async function updateNote(id, content) {
  const response = await fetch(
    `${API_BASE_URL}/notes/${id}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ content }),
    }
  );

  return handleResponse(response);
}

export async function deleteNote(id) {
  const response = await fetch(
    `${API_BASE_URL}/notes/${id}`,
    {
      method: 'DELETE',
    }
  );

  return handleResponse(response);
}
