import { useUserGuardContext } from "app/auth";

const Dashboard = () => {
  const { user } = useUserGuardContext();

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold">Welcome to your Dashboard</h1>
      <p className="mt-2 text-muted-foreground">
        You are logged in as: {user.primaryEmail?.emailAddress}
      </p>
    </div>
  );
};

export default Dashboard;
