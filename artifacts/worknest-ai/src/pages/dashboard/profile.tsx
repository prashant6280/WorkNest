import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useGetMe, useUpdateProfile, useGetMyWorkerProfile, useUpdateWorkerProfile } from '@workspace/api-client-react';
import { useAuth } from '@/hooks/use-auth';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional().nullable(),
  avatar: z.string().url('Must be a valid URL').optional().nullable().or(z.literal('')),
});

const workerProfileSchema = z.object({
  bio: z.string().optional().nullable(),
  hourlyRate: z.coerce.number().min(5, 'Hourly rate must be at least $5').optional().nullable(),
  experience: z.coerce.number().min(0).max(50).optional().nullable(),
  skills: z.string().optional().nullable(), // Will be split by comma
  workingHoursStart: z.string().optional().nullable(),
  workingHoursEnd: z.string().optional().nullable(),
});

export default function ProfilePage() {
  const { user: authUser, updateUser } = useAuth();
  const { toast } = useToast();
  
  const { data: user, isLoading: loadingUser } = useGetMe();
  const isWorker = authUser?.role === 'worker';
  
  const { data: workerProfile, isLoading: loadingWorkerProfile } = useGetMyWorkerProfile({
    query: { enabled: isWorker }
  });

  const updateProfileMutation = useUpdateProfile();
  const updateWorkerProfileMutation = useUpdateWorkerProfile();

  const userForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      phone: '',
      avatar: '',
    },
  });

  const workerForm = useForm<z.infer<typeof workerProfileSchema>>({
    resolver: zodResolver(workerProfileSchema),
    defaultValues: {
      bio: '',
      hourlyRate: 0,
      experience: 0,
      skills: '',
      workingHoursStart: '09:00',
      workingHoursEnd: '17:00',
    },
  });

  const userInitRef = useRef(false);
  const workerInitRef = useRef(false);

  useEffect(() => {
    if (user && !userInitRef.current) {
      userForm.reset({
        name: user.name,
        phone: user.phone || '',
        avatar: user.avatar || '',
      });
      userInitRef.current = true;
    }
  }, [user, userForm]);

  useEffect(() => {
    if (workerProfile && !workerInitRef.current) {
      workerForm.reset({
        bio: workerProfile.bio || '',
        hourlyRate: workerProfile.hourlyRate,
        experience: workerProfile.experience || 0,
        skills: workerProfile.skills?.join(', ') || '',
        workingHoursStart: workerProfile.workingHoursStart || '09:00',
        workingHoursEnd: workerProfile.workingHoursEnd || '17:00',
      });
      workerInitRef.current = true;
    }
  }, [workerProfile, workerForm]);

  const onUserSubmit = (values: z.infer<typeof profileSchema>) => {
    updateProfileMutation.mutate({ data: values }, {
      onSuccess: (data) => {
        updateUser(data); // Sync local auth state
        toast({ title: 'Profile updated successfully' });
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: 'Update failed',
          description: error?.message || 'Could not update profile',
        });
      }
    });
  };

  const onWorkerSubmit = (values: z.infer<typeof workerProfileSchema>) => {
    const dataToSubmit = {
      ...values,
      skills: values.skills ? values.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
    };
    
    updateWorkerProfileMutation.mutate({ data: dataToSubmit }, {
      onSuccess: () => {
        toast({ title: 'Professional details updated' });
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: 'Update failed',
          description: error?.message || 'Could not update professional details',
        });
      }
    });
  };

  if (loadingUser || (isWorker && loadingWorkerProfile)) {
    return (
      <DashboardLayout>
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold tracking-tight mb-8">Account Settings</h1>

        <div className="grid gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your basic account details.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-8 mb-8">
                <div className="flex flex-col items-center gap-4">
                  <Avatar className="h-24 w-24 border border-border">
                    <AvatarImage src={userForm.watch('avatar') || undefined} />
                    <AvatarFallback className="text-2xl">{userForm.watch('name')?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                  <Badge variant="outline" className="capitalize">{user?.role}</Badge>
                </div>
                
                <div className="flex-1">
                  <Form {...userForm}>
                    <form onSubmit={userForm.handleSubmit(onUserSubmit)} className="space-y-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <FormField
                          control={userForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl><Input {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="space-y-2">
                          <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Email</label>
                          <Input value={user?.email} disabled className="bg-muted" />
                        </div>
                      </div>
                      
                      <div className="grid sm:grid-cols-2 gap-4">
                        <FormField
                          control={userForm.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone Number</FormLabel>
                              <FormControl><Input {...field} value={field.value || ''} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={userForm.control}
                          name="avatar"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Avatar URL</FormLabel>
                              <FormControl><Input {...field} value={field.value || ''} placeholder="https://..." /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="flex justify-end pt-4">
                        <Button type="submit" disabled={updateProfileMutation.isPending}>
                          {updateProfileMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          Save Changes
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              </div>
            </CardContent>
          </Card>

          {isWorker && (
            <Card>
              <CardHeader>
                <CardTitle>Professional Details</CardTitle>
                <CardDescription>Manage how you appear to customers on the marketplace.</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...workerForm}>
                  <form onSubmit={workerForm.handleSubmit(onWorkerSubmit)} className="space-y-6">
                    <FormField
                      control={workerForm.control}
                      name="bio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>About You</FormLabel>
                          <FormControl>
                            <Textarea 
                              className="min-h-32" 
                              placeholder="Tell customers about your experience and why they should hire you..."
                              {...field} 
                              value={field.value || ''}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid sm:grid-cols-3 gap-6">
                      <FormField
                        control={workerForm.control}
                        name="hourlyRate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Hourly Rate ($)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                                <Input type="number" className="pl-7" {...field} value={field.value || ''} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={workerForm.control}
                        name="experience"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Years Experience</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} value={field.value || ''} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={workerForm.control}
                      name="skills"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Skills (comma separated)</FormLabel>
                          <FormControl>
                            <Input placeholder="Plumbing, Pipe fitting, HVAC..." {...field} value={field.value || ''} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid sm:grid-cols-2 gap-6">
                      <FormField
                        control={workerForm.control}
                        name="workingHoursStart"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Start Time</FormLabel>
                            <FormControl>
                              <Input type="time" {...field} value={field.value || ''} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={workerForm.control}
                        name="workingHoursEnd"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>End Time</FormLabel>
                            <FormControl>
                              <Input type="time" {...field} value={field.value || ''} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="flex justify-end pt-4 border-t border-border">
                      <Button type="submit" disabled={updateWorkerProfileMutation.isPending}>
                        {updateWorkerProfileMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Professional Details
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
