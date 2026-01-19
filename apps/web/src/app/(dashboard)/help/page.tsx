import { BookOpen, MessageCircle, FileText, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const helpSections = [
  {
    title: 'Getting Started',
    description: 'Learn the basics of creating training content',
    icon: BookOpen,
    items: [
      'Creating your first training',
      'Understanding modules, topics, and tasks',
      'Using the content editor',
      'Publishing your training',
    ],
  },
  {
    title: 'AI Features',
    description: 'Make the most of AI-assisted authoring',
    icon: MessageCircle,
    items: [
      'Using AI suggestions',
      'Generating full trainings',
      'Creating assessment questions',
      'Managing knowledge sources',
    ],
  },
  {
    title: 'Best Practices',
    description: 'Tips for creating effective training content',
    icon: FileText,
    items: [
      'Writing clear learning objectives',
      'Structuring content for engagement',
      'Creating effective assessments',
      'Reviewing and iterating',
    ],
  },
];

export default function HelpPage() {
  return (
    <div className="p-4 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Help & Support</h1>
        <p className="text-muted-foreground">
          Find answers and learn how to use the platform
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
        {helpSections.map((section) => (
          <Card key={section.title}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <section.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">{section.title}</CardTitle>
                  <CardDescription>{section.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {section.items.map((item) => (
                  <li key={item}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start h-auto py-2 px-3 text-sm font-normal"
                    >
                      {item}
                    </Button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Need More Help?</CardTitle>
          <CardDescription>
            Can&apos;t find what you&apos;re looking for? We&apos;re here to help.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-4">
          <Button variant="outline" className="flex-1">
            <MessageCircle className="mr-2 h-4 w-4" />
            Contact Support
          </Button>
          <Button variant="outline" className="flex-1">
            <ExternalLink className="mr-2 h-4 w-4" />
            View Documentation
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
