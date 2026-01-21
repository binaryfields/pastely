-- name: CreateUser :one
INSERT INTO users (
  email, password, username
) VALUES (
  $1, $2, $3
)
RETURNING *;

-- name: UpdateUser :execrows
UPDATE users
SET
    email = COALESCE($2, email),
    password = COALESCE($3, password),
    username = COALESCE($4, username),
    updated_at = NOW()
WHERE id = $1;

-- name: DeleteUser :execrows
DELETE FROM users
WHERE id = $1;

-- name: GetUserByID :one
SELECT * FROM users
WHERE id = $1 LIMIT 1;

-- name: GetUserByEmail :one
SELECT * FROM users
WHERE email = $1 LIMIT 1;
