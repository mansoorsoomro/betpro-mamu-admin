import { Component, OnInit } from '@angular/core';
import { IonicModule, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

interface AssessmentQuestion {
  id: string;
  text: string;
  response: 'yes' | 'no' | null;
}

interface GamingTool {
  id: string;
  title: string;
  description: string;
  active: boolean;
}

interface SupportOption {
  id: string;
  title: string;
  description: string;
  contactInfo: string;
}

@Component({
  selector: 'app-responsible-gaming',
  templateUrl: './responsible-gaming.page.html',
  styleUrls: ['./responsible-gaming.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class ResponsibleGamingPage implements OnInit {
  selfExclusionPeriods = [
    { value: '24h', label: '24 Hours' },
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' },
    { value: '90d', label: '90 Days' },
    { value: '180d', label: '180 Days' },
    { value: '365d', label: '1 Year' }
  ];

  sessionTime: string = '45m';
  todaySpend: number = 2500;
  coolDownTime: string = '2h';

  assessmentQuestions: AssessmentQuestion[] = [
    {
      id: '1',
      text: 'Do you feel the need to bet with increasing amounts of money?',
      response: null
    },
    {
      id: '2',
      text: 'Have you tried to control, cut back or stop gambling?',
      response: null
    },
    {
      id: '3',
      text: 'Do you feel restless or irritable when trying to cut down on gambling?',
      response: null
    },
    {
      id: '4',
      text: 'Do you gamble to escape problems or relieve feelings of helplessness?',
      response: null
    }
  ];

  gamingTools: GamingTool[] = [
    {
      id: '1',
      title: 'Self-Exclusion',
      description: 'Temporarily restrict access to your betting account',
      active: false
    },
    {
      id: '2',
      title: 'Deposit Limits',
      description: 'Set daily, weekly, or monthly deposit limits',
      active: true
    },
    {
      id: '3',
      title: 'Reality Check',
      description: 'Receive regular reminders about your betting activity',
      active: true
    },
    {
      id: '4',
      title: 'Cool Down Period',
      description: 'Take a break from betting for a specified period',
      active: false
    }
  ];

  supportOptions: SupportOption[] = [
    {
      id: '1',
      title: 'Gambling Helpline',
      description: '24/7 support for gambling-related issues',
      contactInfo: '1800-123-4567'
    },
    {
      id: '2',
      title: 'Professional Counseling',
      description: 'Connect with licensed gambling counselors',
              contactInfo: 'support@batproapp.com'
    },
    {
      id: '3',
      title: 'Self-Help Resources',
      description: 'Access to educational materials and support groups',
              contactInfo: 'resources@batproapp.com'
    }
  ];

  constructor(private alertController: AlertController, private router: Router) {}

  ngOnInit() {
    this.calculateStats();
  }

  calculateStats() {
    // Implement stats calculation logic
    // This could include fetching real-time data from a service
  }

  setResponse(questionId: string, response: 'yes' | 'no') {
    const question = this.assessmentQuestions.find(q => q.id === questionId);
    if (question) {
      question.response = response;
      this.evaluateResponses();
    }
  }

  evaluateResponses() {
    const yesResponses = this.assessmentQuestions.filter(q => q.response === 'yes').length;
    if (yesResponses >= 3) {
      // Show warning or recommendation for professional help
      console.log('Consider seeking professional help');
    }
  }

  toggleTool(toolId: string) {
    const tool = this.gamingTools.find(t => t.id === toolId);
    if (tool) {
      tool.active = !tool.active;
      // Implement tool activation/deactivation logic
      console.log(`${tool.title} ${tool.active ? 'activated' : 'deactivated'}`);
    }
  }

  contactSupport(supportId: string) {
    const support = this.supportOptions.find(s => s.id === supportId);
    if (support) {
      // Implement contact logic based on support type
      if (support.contactInfo.startsWith('1800')) {
        window.location.href = `tel:${support.contactInfo}`;
      } else {
        window.location.href = `mailto:${support.contactInfo}`;
      }
    }
  }

  onShare() {
    // Implement share functionality
    console.log('Share responsible gaming resources');
  }

  onHelp() {
    // Implement help functionality
    const whatsappNumber = '1234567890'; // Replace with actual support number
    const message = 'I need help with responsible gaming';
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  }

  goBack() {
    this.router.navigate(['/profile']);
  }

  goToProfile() {
    this.router.navigate(['/profile']);
  }

  async confirmSelfExclusion(period: string) {
    const alert = await this.alertController.create({
      header: 'Confirm Self-Exclusion',
      message: `Are you sure you want to self-exclude for ${period}? This action cannot be undone.`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Confirm',
          handler: () => {
            this.applySelfExclusion(period);
          }
        }
      ]
    });

    await alert.present();
  }

  applySelfExclusion(period: string) {
    // Implement self-exclusion logic
    console.log('Applying self-exclusion for period:', period);
  }

  openHelpCenter() {
    // Navigate to help center
    console.log('Opening help center');
  }

  openSupport() {
    // Open support chat/email
    console.log('Opening support');
  }
} 