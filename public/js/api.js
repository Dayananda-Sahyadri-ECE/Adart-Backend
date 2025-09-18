export async function fetchArtworks() {
  const res = await fetch('/api/artworks');
  return res.json();
}

export async function uploadArtwork({ file, title, price, category, description, stock, adminToken }) {
  const fd = new FormData();
  fd.append('image', file);
  fd.append('title', title);
  fd.append('price', price);
  fd.append('category', category || 'General');
  fd.append('description', description || '');
  fd.append('stock', stock || 10);
  fd.append('adminToken', adminToken);

  const res = await fetch('/api/artworks', {
    method: 'POST',
    body: fd
  });
  if (!res.ok) throw new Error('Upload failed');
  return res.json();
}

export async function toggleFeatured(id, adminToken) {
  const res = await fetch(`/api/artworks/${id}/featured`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-token': adminToken },
    body: JSON.stringify({})
  });
  return res.json();
}

export async function deleteArtwork(id, adminToken) {
  const res = await fetch(`/api/artworks/${id}`, {
    method: 'DELETE',
    headers: { 'x-admin-token': adminToken }
  });
  return res.json();
}

export async function createOrder(amountPaise) {
  const res = await fetch('/api/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: amountPaise })
  });
  return res.json();
}
