import { Link, useNavigate } from "react-router-dom";
import { useUser } from "@stackframe/react";
import { stackClientApp } from "app/auth";
import { Button } from "@/components/ui/button";

const Header = () => {
  const user = useUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate(stackClientApp.urls.signOut);
  };

  return (
    <header className="bg-background border-b">
      <nav
        className="container mx-auto flex items-center justify-between p-4"
        aria-label="Global"
      >
        <div className="flex lg:flex-1">
          <Link to="/" className="-m-1.5 p-1.5 text-xl font-bold">
            FASTag QuickPay
          </Link>
        </div>
        <div className="flex items-center gap-x-4">
          {user ? (
            <>
              <span className="text-sm font-medium text-muted-foreground">
                {user.primaryEmail?.emailAddress || "Welcome"}
              </span>
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login-page">
                <Button variant="ghost">Log in</Button>
              </Link>
              <Link to="/sign-up-page">
                <Button>Sign up</Button>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
