-- name: CreateSnippet :one
INSERT INTO snippets (id, title, content, user_id, expires_at)
VALUES ($1, $2, $3, $4, $5)
RETURNING *;

-- name: UpdateSnippet :execrows
UPDATE snippets
SET
    title = COALESCE($2, title),
    content = COALESCE($3, content),
    user_id = COALESCE($4, user_id),
    expires_at = COALESCE($5, expires_at)
WHERE id = $1;

-- name: DeleteSnippet :execrows
DELETE FROM snippets
WHERE id = $1;

-- name: GetSnippetByID :one
SELECT *
FROM snippets
WHERE id = $1;

-- name: ListSnippets :many
SELECT *
FROM snippets
ORDER BY created_at DESC
LIMIT $1 OFFSET $2;

-- name: CountSnippets :one
SELECT COUNT(*) FROM snippets;

-- name: CountSnippetsByUser :one
SELECT COUNT(*)
FROM snippets
WHERE user_id = $1;

-- name: DeleteExpiredSnippets :execrows
DELETE FROM snippets WHERE expires_at < NOW();
