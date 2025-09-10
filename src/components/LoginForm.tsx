import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authenticateUser, setCurrentUser } from '@/lib/storage';
import { toast } from 'sonner';
import { ShoppingBag } from 'lucide-react';

interface LoginFormProps {
  onLoginSuccess: () => void;
}

const LoginForm = ({ onLoginSuccess }: LoginFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const user = authenticateUser(email, password);
      if (user) {
        setCurrentUser(user);
        toast.success(`Welcome back, ${user.name}!`);
        onLoginSuccess();
      } else {
        toast.error('Invalid credentials. Please check your email and password.');
      }
    } catch (error) {
      toast.error('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (role: 'admin' | 'cashier') => {
    const demoEmail = role === 'admin' ? 'admin@pos.com' : 'cashier@pos.com';
    const user = authenticateUser(demoEmail, 'demo');
    if (user) {
      setCurrentUser(user);
      toast.success(`Logged in as ${role}!`);
      onLoginSuccess();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-primary/10 rounded-full">
              <ShoppingBag className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
            POS System
          </CardTitle>
          <CardDescription>
            Sign in to access your point of sale system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Demo Accounts</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              onClick={() => handleDemoLogin('admin')}
              className="text-sm"
            >
              Admin Demo
            </Button>
            <Button
              variant="outline"
              onClick={() => handleDemoLogin('cashier')}
              className="text-sm"
            >
              Cashier Demo
            </Button>
          </div>

          <div className="text-xs text-muted-foreground text-center">
            <p>Demo Credentials:</p>
            <p>Admin: admin@pos.com</p>
            <p>Cashier: cashier@pos.com</p>
            <p className="mt-1">Password: any value</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginForm;