-- name: CreateSnippet :one
INSERT INTO snippets (id, user_id, title, content, language, size, expires_at)
VALUES ($1, $2, $3, $4, $5, $6, $7)
RETURNING *;

-- name: UpdateSnippet :execrows
UPDATE snippets
SET
    user_id = COALESCE($2, user_id),
    title = COALESCE($3, title),
    content = COALESCE($4, content),
    language = COALESCE($5, language),
    expires_at = COALESCE($6, expires_at)
WHERE id = $1;

-- name: DeleteSnippet :execrows
DELETE FROM snippets
WHERE id = $1;

-- name: GetSnippetByID :one
SELECT *
FROM snippets
WHERE id = $1;

-- name: GetSnippetWithAuthor :one
SELECT s.*, u.username
FROM snippets s
JOIN users u ON s.user_id = u.id
WHERE s.id = $1;

-- name: ListSnippets :many
SELECT s.id, s.user_id, s.title, LEFT(s.content, 256) AS content, s.language, s.size, s.views, s.expires_at, s.created_at, u.username
FROM snippets s
JOIN users u ON s.user_id = u.id
WHERE (@username::text = '' OR u.username = @username)
ORDER BY
  CASE WHEN @sort_by::text = 'created_at' AND @sort_order::text = 'asc'  THEN s.created_at END ASC,
  CASE WHEN @sort_by::text = 'created_at' AND @sort_order::text = 'desc' THEN s.created_at END DESC,
  CASE WHEN @sort_by::text = 'views' AND @sort_order::text = 'asc'  THEN s.views END ASC,
  CASE WHEN @sort_by::text = 'views' AND @sort_order::text = 'desc' THEN s.views END DESC,
  CASE WHEN @sort_by::text = 'title' AND @sort_order::text = 'asc'  THEN LOWER(s.title) END ASC,
  CASE WHEN @sort_by::text = 'title' AND @sort_order::text = 'desc' THEN LOWER(s.title) END DESC
LIMIT $1 OFFSET $2;

-- name: CountSnippets :one
SELECT COUNT(*)
FROM snippets s
JOIN users u ON s.user_id = u.id
WHERE (@username::text = '' OR u.username = @username);

-- name: CountSnippetsByUser :one
SELECT COUNT(*)
FROM snippets
WHERE user_id = $1;

-- name: DeleteExpiredSnippets :execrows
DELETE FROM snippets WHERE expires_at < NOW();

-- name: IncrementSnippetViews :execrows
UPDATE snippets SET views = views + 1 WHERE id = $1;

-- name: LikeSnippet :exec
INSERT INTO snippet_likes (snippet_id, user_id)
VALUES ($1, $2)
ON CONFLICT DO NOTHING;

-- name: UnlikeSnippet :execrows
DELETE FROM snippet_likes WHERE snippet_id = $1 AND user_id = $2;

-- name: CountSnippetLikes :one
SELECT COUNT(*) FROM snippet_likes WHERE snippet_id = $1;

-- name: HasUserLikedSnippet :one
SELECT EXISTS(
    SELECT 1 FROM snippet_likes WHERE snippet_id = $1 AND user_id = $2
) AS liked;
