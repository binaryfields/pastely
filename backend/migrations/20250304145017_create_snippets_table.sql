-- +goose Up
-- +goose StatementBegin
CREATE TABLE IF NOT EXISTS snippets (
    id varchar(22) PRIMARY KEY,
    title varchar(100) NOT NULL,
    content text NOT NULL,
    user_id bigint NOT NULL,
    created_at timestamp NOT NULL,
    expires_at timestamp NOT NULL
);

CREATE INDEX idx_snippets_user_id ON snippets (user_id);

CREATE INDEX idx_snippets_created_at ON snippets (created_at);

CREATE INDEX idx_snippets_expires_at ON snippets (expires_at);

-- +goose StatementEnd
-- +goose Down
-- +goose StatementBegin
DROP INDEX IF EXISTS idx_snippets_user_id;

DROP INDEX IF EXISTS idx_snippets_created_at;

DROP INDEX IF EXISTS idx_snippets_expires_at;

DROP TABLE IF EXISTS snippets;

-- +goose StatementEnd
