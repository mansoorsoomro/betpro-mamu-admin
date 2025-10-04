import { Component, ViewChild, CUSTOM_ELEMENTS_SCHEMA, type AfterViewInit } from "@angular/core"
import { CommonModule } from "@angular/common"
import { IonicModule } from "@ionic/angular"
import { Router } from "@angular/router"

// Add register for Swiper
import { register } from "swiper/element/bundle"
register()

interface OnboardingSlide {
  id: number
  title: string
  subtitle: string
  icon: string
  illustration: string
}

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.page.html',
  styleUrls: ['./onboarding.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class OnboardingPage implements AfterViewInit {
  @ViewChild("slides", { static: false }) slides!: any

  currentSlide = 0
  isLastSlide = false

  slideOpts = {
    initialSlide: 0,
    speed: 400,
    spaceBetween: 20,
    centeredSlides: true,
    allowTouchMove: true,
  }

  onboardingSlides: OnboardingSlide[] = [
    {
      id: 1,
      title: "Elite Platform",
      subtitle: "Join the exclusive community of premium sports bettors. Experience cutting-edge technology with real-time updates, expert insights, and a sophisticated betting environment designed for winners.",
      icon: "shield-checkmark",
      illustration: "🏆",
    },
    {
      id: 2,
      title: "Instant Betting",
      subtitle: "Place your bets with lightning speed and track your winnings in real-time. Our advanced platform ensures you never miss a winning opportunity with instant notifications and detailed analytics.",
      icon: "flash",
      illustration: "⚡",
    },
    {
      id: 3,
      title: "Premium Withdrawals",
      subtitle: "Access your winnings instantly with our premium withdrawal system. Enjoy secure transactions and flexible payment options that put you in complete control of your earnings, anytime, anywhere.",
      icon: "wallet",
      illustration: "💰",
    },
  ]

  constructor(private router: Router) {}

  ngAfterViewInit() {
    // Initialize Swiper with options
    const swiperEl = this.slides.nativeElement
    Object.assign(swiperEl, this.slideOpts)
    swiperEl.initialize()

    // Add slide change listener
    swiperEl.addEventListener("swiperslidechange", () => {
      this.onSlideChange()
    })
  }

  async nextSlide() {
    if (this.isLastSlide) {
      this.finishOnboarding()
    } else {
      this.slides.nativeElement.swiper.slideNext()
    }
  }

  async prevSlide() {
    this.slides.nativeElement.swiper.slidePrev()
  }

  onSlideChange() {
    const activeIndex = this.slides.nativeElement.swiper.activeIndex
    this.currentSlide = activeIndex
    this.isLastSlide = activeIndex === this.onboardingSlides.length - 1
  }

  skipOnboarding() {
    this.finishOnboarding()
  }

  finishOnboarding() {
    // Navigate to landing page
    this.router.navigate(["/login"])
  }

  async goToSlide(index: number) {
    this.slides.nativeElement.swiper.slideTo(index)
  }
}

export default OnboardingPage
