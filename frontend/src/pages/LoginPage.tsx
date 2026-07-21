import { Link, useLocation, useNavigate } from "react-router-dom";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { Card, CardContent } from "@/shared/ui/card";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const handleSuccess = () => {
    navigate(from, { replace: true });
  };

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center py-8">
      <div className="mb-6 flex flex-col items-center text-center">
        <span className="mb-4 grid size-11 place-items-center rounded-xl bg-primary font-mono text-base font-bold text-primary-foreground shadow-sm">
          {"{ }"}
        </span>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Log in to your Pastely account.
        </p>
      </div>
      <Card>
        <CardContent>
          <LoginForm onSuccess={handleSuccess} />
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-medium text-foreground underline decoration-primary underline-offset-4 hover:decoration-2"
            >
              Sign up
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
