import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-secondary/10">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                <i className="fas fa-seedling text-primary-foreground text-xl"></i>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Digital Krishi Officer</h1>
                <p className="text-sm text-muted-foreground">AI-Powered Agricultural Advisory System</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            Smart Farming for <span className="text-primary">Kerala</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Get instant agricultural advice in English and Malayalam. Upload plant images for disease detection, 
            chat with AI assistant, and connect with agricultural officers.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/farmer">
              <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">
                <i className="fas fa-user mr-2"></i>
                I'm a Farmer
              </Button>
            </Link>
            <Link href="/officer">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                <i className="fas fa-user-tie mr-2"></i>
                I'm an Officer
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card className="border-border shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                <i className="fas fa-comments text-primary text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold mb-3">Bilingual Chat</h3>
              <p className="text-muted-foreground">
                Chat in English or Malayalam. Our AI understands both languages and provides 
                localized advice for Kerala farmers.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="w-16 h-16 bg-secondary/10 rounded-xl flex items-center justify-center mb-4">
                <i className="fas fa-camera text-secondary text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold mb-3">Disease Detection</h3>
              <p className="text-muted-foreground">
                Upload photos of your crops to get instant disease identification and treatment 
                recommendations powered by AI.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="w-16 h-16 bg-accent/10 rounded-xl flex items-center justify-center mb-4">
                <i className="fas fa-user-tie text-accent text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold mb-3">Expert Officers</h3>
              <p className="text-muted-foreground">
                Connect with certified agricultural officers for personalized guidance and 
                complex problem resolution.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Stats Section */}
        <div className="bg-card border border-border rounded-2xl p-8 mb-16">
          <h3 className="text-2xl font-bold text-center mb-8">Helping Kerala Farmers</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">1000+</div>
              <div className="text-muted-foreground">Farmers Helped</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-secondary mb-2">5000+</div>
              <div className="text-muted-foreground">Queries Resolved</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-accent mb-2">14</div>
              <div className="text-muted-foreground">Districts Covered</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-chart-4 mb-2">24/7</div>
              <div className="text-muted-foreground">AI Availability</div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h3 className="text-3xl font-bold mb-4">Ready to Start Smart Farming?</h3>
          <p className="text-xl text-muted-foreground mb-8">
            Join thousands of Kerala farmers who are already using our AI-powered advisory system.
          </p>
          <Link href="/farmer">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
              Start Chatting Now
              <i className="fas fa-arrow-right ml-2"></i>
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-muted-foreground">
            <p>&copy; 2025 Digital Krishi Officer. Smart India Hackathon MVP.</p>
            <p className="mt-2">Empowering Kerala farmers with AI-powered agricultural guidance.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
