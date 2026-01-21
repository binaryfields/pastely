# Pastely Backend

## Principles

1. Vertical feature slices — each feature package owns its full stack (handler, service, repository, models, DTOs, tests). Everything for one feature lives together.

2. Dependencies flow inward — features depend on app/ and platform/, never on each other. Cross-feature communication goes through interfaces defined by the consumer. When features need to talk, the consumer defines the interface it needs.

3. platform/ is infrastructure — contains all the external concerns like databases, external systems, 3rd party libraries.

4. app/ is shared application concerns — shared types and shared logic.

5. cmd/ is the composition root — builds the dependency container, registers routes, starts the server. Binary-specific wiring lives here, not in internal/.

6. Interface Segregation — define interfaces where they're consumed, not where they're implemented. Keep them narrow to what the consumer actually needs.

7. Use database.\* models as domain entities — sqlc-generated models are reused directly to avoid duplication. No separate domain model layer.
