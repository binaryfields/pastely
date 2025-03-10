-- name: GetSnippetByID :one
SELECT *
FROM snippets
WHERE id = $1;

-- name: ListSnippets :many
SELECT *
FROM snippets
ORDER BY created_at DESC;

-- name: CreateSnippet :exec
INSERT INTO snippets (id, title, content, user_id, expires_at, created_at)
VALUES ($1, $2, $3, $4, $5, $6);

-- name: UpdateSnippet :exec
UPDATE snippets SET title = $2, content = $3, user_id = $4, expires_at = $5, created_at = $6
WHERE id = $1;

-- name: DeleteSnippet :exec
DELETE FROM snippets
WHERE id = $1;

-- name: CountSnippetsByUser :one
SELECT COUNT(*)
FROM snippets
WHERE user_id = $1;
