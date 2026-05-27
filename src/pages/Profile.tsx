import React, { useState, useEffect } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollReveal } from '@/components/animations';
import { 
  User, 
  Mail, 
  MapPin, 
  Phone, 
  Save, 
  Wallet,
  CheckCircle2
} from 'lucide-react';

interface ProfileData {
  fullName: string;
  email: string;
  shippingAddress: string;
  phoneNumber: string;
}

const Profile: React.FC = () => {
  const { account, balance, isConnected } = useWeb3();
  const [profileData, setProfileData] = useState<ProfileData>({
    fullName: '',
    email: '',
    shippingAddress: '',
    phoneNumber: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Load profile data from localStorage on mount
  useEffect(() => {
    if (account) {
      const stored = localStorage.getItem(`profile_${account}`);
      if (stored) {
        try {
          setProfileData(JSON.parse(stored));
        } catch (e) {
          console.error("Failed to parse stored profile data");
        }
      }
    }
  }, [account]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) return;

    setIsSaving(true);
    
    // Simulate network delay for UI feedback
    setTimeout(() => {
      localStorage.setItem(`profile_${account}`, JSON.stringify(profileData));
      setIsSaving(false);
      setShowSuccess(true);
      
      setTimeout(() => setShowSuccess(false), 3000);
    }, 600);
  };

  if (!isConnected) {
    return (
      <div className="bg-blockchain-alt pt-24 pb-12 text-sans min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="text-center py-20">
              <div className="w-20 h-20 mx-auto mb-6 bg-white/5 rounded-full flex items-center justify-center">
                <User className="w-10 h-10 text-gray-500" />
              </div>
              <h2 className="font-display text-2xl font-bold text-white mb-2">
                Connect Your Wallet
              </h2>
              <p className="text-gray-400">
                Please connect your MetaMask wallet to view your profile
              </p>
            </div>
          </ScrollReveal>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-blockchain-alt pt-24 pb-12 text-sans min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <ScrollReveal>
          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold text-white mb-2">My Profile</h1>
            <p className="text-gray-400">
              Manage your personal details and view your connected wallet
            </p>
          </div>
        </ScrollReveal>

        <div className="space-y-6">
          {/* Wallet Info Card */}
          <ScrollReveal delay={0.1}>
            <Card className="glass-card-premium overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-bl-full -z-10" />
              <CardHeader>
                <CardTitle className="font-display text-white flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-purple-400" />
                  Connected Wallet
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-gray-400 mb-1 block">Wallet Address</Label>
                  <div className="p-3 bg-white/5 border border-white/10 rounded-lg flex items-center justify-between">
                    <span className="text-white font-mono text-sm break-all">
                      {account}
                    </span>
                    <div className="flex items-center gap-2 px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      Connected
                    </div>
                  </div>
                </div>
                <div>
                  <Label className="text-gray-400 mb-1 block">Current Balance</Label>
                  <div className="text-2xl font-bold text-white">
                    {parseFloat(balance).toFixed(4)} <span className="text-purple-400 text-lg">ETH</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>

          {/* Personal Details Form */}
          <ScrollReveal delay={0.2}>
            <Card className="glass-card-premium hover-glow-effect">
              <CardHeader>
                <CardTitle className="font-display text-white">Personal Information</CardTitle>
                <CardDescription className="text-gray-400">
                  These details are saved locally in your browser and used to pre-fill your checkout forms.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSave} className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div className="space-y-2">
                      <Label htmlFor="fullName" className="text-gray-300">Full Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <Input
                          id="fullName"
                          name="fullName"
                          placeholder="John Doe"
                          value={profileData.fullName}
                          onChange={handleChange}
                          className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-purple-500 transition-colors"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-gray-300">Email Address</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          placeholder="john@example.com"
                          value={profileData.email}
                          onChange={handleChange}
                          className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-purple-500 transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Phone Number */}
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber" className="text-gray-300">Phone Number (Optional)</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <Input
                        id="phoneNumber"
                        name="phoneNumber"
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        value={profileData.phoneNumber}
                        onChange={handleChange}
                        className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-purple-500 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Shipping Address */}
                  <div className="space-y-2">
                    <Label htmlFor="shippingAddress" className="text-gray-300">Default Shipping Address</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-[18px] -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <Input
                        id="shippingAddress"
                        name="shippingAddress"
                        placeholder="123 Example St, City, State ZIP"
                        value={profileData.shippingAddress}
                        onChange={handleChange}
                        className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-purple-500 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Save Button */}
                  <div className="pt-4 flex items-center justify-between border-t border-white/10">
                    <div className="h-6">
                      {showSuccess && (
                        <span className="flex items-center text-green-400 text-sm animate-in fade-in slide-in-from-left-4">
                          <CheckCircle2 className="w-4 h-4 mr-1" />
                          Profile saved successfully
                        </span>
                      )}
                    </div>
                    <Button 
                      type="submit" 
                      disabled={isSaving}
                      className="bg-purple-600 hover:bg-purple-700 min-w-[120px]"
                    >
                      {isSaving ? (
                        <>
                          <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Save Changes
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
};

export default Profile;
