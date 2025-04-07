-- name: CreateUser :exec
INSERT INTO users (
  email, password, name, created_at, updated_at
) VALUES (
  $1, $2, $3, $4, $5
);

-- name: UpdateUser :exec
UPDATE users
SET email = $2, password = $3, name = $4, updated_at = $5
WHERE id = $1;

-- name: DeleteUser :exec
DELETE FROM users
WHERE id = $1;

-- name: GetUserByID :one
SELECT * FROM users
WHERE id = $1 LIMIT 1;

-- name: GetUserByEmail :one
SELECT * FROM users
WHERE email = $1 LIMIT 1;
