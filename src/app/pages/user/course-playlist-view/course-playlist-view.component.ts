import {Component, inject, OnInit, ViewChild, ElementRef} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {Subscription} from 'rxjs';
import {CourseService} from '../../../services/common/course.service';
import {Course} from '../../../interfaces/common/course.interface';
import {UiService} from '../../../services/core/ui.service';
import {faAngleRight} from '@fortawesome/free-solid-svg-icons';
import {User} from "../../../interfaces/common/user.interface";
import {ReloadService} from "../../../services/core/reload.service";
import {UserDataService} from "../../../services/common/user-data.service";
import { Router } from '@angular/router';
import {OrderService} from "../../../services/common/order.service";
import {Order} from "../../../interfaces/common/order.interface";
@Component({
  selector: 'app-course-playlist-view',
  templateUrl: './course-playlist-view.component.html',
  styleUrls: ['./course-playlist-view.component.scss'],
})
export class CoursePlaylistViewComponent implements OnInit {
  // Font Awesome Icon
  faAngleRight = faAngleRight;

  // Store Data
  course: Course;
  order: Order;
  selectedType: string;
  selectedVideo: string;
  selectedAttachment: string;
  id: string | any;
  orderId: string | any;
  expendedIndex: number = 0;

  @ViewChild('videoPlayer') videoPlayer: ElementRef;

  // Subscriptions
  private subGetData!: Subscription;

  // Store Data
  user: User | any;
  // Subscriptions
  private subGetData1: Subscription;
  private subGetData2: Subscription;

  // Inject
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly courseService = inject(CourseService);
  private readonly uiService = inject(UiService);
  private readonly reloadService = inject(ReloadService);
  private readonly userDataService = inject(UserDataService);
  private readonly orderService = inject(OrderService);
  private readonly router = inject(Router);

  ngOnInit() {
    this.subGetData1 = this.activatedRoute.paramMap.subscribe({
      next: (res) => {
        this.id = res.get('id');
        if (this.id) {
          this.getCourseForPreviewByUser(this.id);
          // this.getOrderDataByUser(this.id);
        }
      },
    });

    this.subGetData1 = this.activatedRoute.queryParamMap.subscribe({
      next: (qPram) => {
        this.orderId = qPram.get('orderId');
        if (this.orderId) {

          this.getOrderDataByUser(this.orderId);
        }
      },
    });

    this.subGetData = this.reloadService.refreshData$.subscribe(() => {
      this.getLoggedInUserInfo();
    })

    // Base Data
    this.getLoggedInUserInfo();
  }

  /**
   * HTTP REQUEST HANDLE
   * getCourseForPreviewByUser()
   */
  private getCourseForPreviewByUser(id: string) {
    const select = 'courseModules isCertificate name totalDuration ';
    this.subGetData2 = this.courseService
      .getCourseForPreviewByUser(id, select)
      .subscribe({
        next: (res) => {
          if (res.success) {
            this.course = res.data;
            if (this.course?.orderType === 'video-course') {
              this.selectedType = 'video-course';
              this.selectedVideo = this.course.courseModules[0].video;
            } else if (this.course?.orderType === 'lecture-sheet') {
              this.selectedType = 'lecture-sheet';
              this.selectedAttachment = this.course.courseModules[0].attachment;
            }
          } else {
            this.uiService.wrong(res.message);
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

 private getOrderDataByUser(id: string) {
    const select = 'orderItem checkoutDate ';
    this.subGetData2 = this.orderService
      .getOrderById(id, select)
      .subscribe({
        next: (res) => {
          if (res.success) {
            console.log(res.data);
            this.order = res.data;
          } else {
            this.uiService.wrong(res.message);
          }
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  /**
   * HTTP REQ HANDLE
   * getLoggedInUserInfo()
   */
  private getLoggedInUserInfo() {
    this.subGetData = this.userDataService.getLoggedInUserData().subscribe({
      next: res => {
        this.user = res.data;
      },
      error: err => {
        console.log(err);
      }
    });
  }

  /**
   * ON CHANGE VIDEO
   * onChangeVideo()
   * onChangeAttachment()
   * onOpenPanel()
   */
  onChangeVideo(url: string) {
    this.selectedType = 'video-course';
    this.selectedVideo = url;
    setTimeout(() => {
      if (this.videoPlayer && this.videoPlayer.nativeElement) {
        this.videoPlayer.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }

  onChangeAttachmentPanel(url: string) {
    if (this.course?.orderType === 'lecture-sheet') {
      this.selectedType = 'lecture-sheet';
      this.selectedAttachment = url;
      window.open(this.selectedAttachment, '_blank');
    }

  }

  onChangeAttachment(url: string) {
    this.selectedType = 'lecture-sheet';
    this.selectedAttachment = url;
  }

  onOpenPanel(event: any, index: number) {
    this.expendedIndex = index;
  }

  /**
   * Download pdf functionality
   * onDownloadPdf()
   */
  async onDownloadPdf(url: string) {
    // const data = await fetch(url);
    const data = await fetch(url, {
      method: 'GET',
      headers: {
        'accept': 'application/blob'
      }
    })
    const blob = await data.blob();
    // console.log('blob',data)
    const objectUrl = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.setAttribute('href', objectUrl)
    link.download = `Tee-${Date.now()}.pdf`;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link)
  }


  downloadForm(): void {
    // Build HTML content based on sodosso-form design and registration form data
    if (!this.user?.name) {
      this.router.navigate(['/account/my-account']);
      return;
    }

    let htmlContent : any;
    // console.log('userData', userData);
      htmlContent = `
<body #pdfContent id="pdf-content" style="font-family: 'Poppins', sans-serif;position: relative; margin: 0 auto; width: 100%; height: auto; background: #fff; padding: 0;">
 <div style="position: absolute; z-index: 0; top: 0; left: 70px; right: 20px; bottom: 0; overflow: hidden;height: 660px;">
    <img src="https://ftp.tee.com.bd/upload/images/tee-final-logo-round-562d.png?auto=format&w=640"
         style="width: 100%; height: 100%; object-fit: contain; opacity: 0.05;"
         alt="Background Image">
  </div>
  <div style="border: 6px solid #d4af37; padding: 40px; width: 900px; margin: 15px auto 0px auto; position: relative;">

    <!-- Header -->
    <div style="display: flex; justify-content: space-between; align-items: center;">
      <div style="display: flex; align-items: center;">
        <img src="https://ftp.tee.com.bd/upload/images/tee-final-logo-round-562d.png?auto=format&w=640" alt="Tee" style="height: 60px; margin-right: 10px;" />

      </div>
<!--      <div style="text-align: right;">-->
<!--        <img src="https://api.qrserver.com/v1/create-qr-code/?data=CA%2FWM3%2F12425&size=80x80" alt="QR" style="height: 80px;" />-->
<!--&lt;!&ndash;        <p style="margin: 4px 0 0; font-size: 12px;">Student ID: <b>CA/WM3/12425</b></p>&ndash;&gt;-->
<!--      </div>-->
    </div>

    <!-- Title -->
    <h1 style="text-align: center; font-size: 40px; letter-spacing: 2px; margin-top: 40px; margin-bottom: 10px;">CERTIFICATE</h1>
<!--    <h2 style="text-align: center; font-size: 20px; font-weight: 500; margin-top: 0;">OF COMPLETION</h2>-->

<!--    &lt;!&ndash; Subheading &ndash;&gt;-->
<!--    <p style="text-align: center; font-size: 16px; margin-top: 20px;">This Certificate Is Proudly Presented To</p>-->

<!--    &lt;!&ndash; Name &ndash;&gt;-->
<!--    <h2 style="text-align: center; font-size: 36px; margin-top: 10px; font-family: 'Brush Script MT', cursive;">${this.user?.name}</h2>-->

    <!-- Description -->
    <p style="text-align: justify; font-size: 20px; line-height: 1.6; max-width: 750px; margin: 20px auto;">
<!--      Was an active Participant at CodeAlpha Virtual Internship Program in Web Development Internship with dedication and hard work.-->
<!--      We really appreciate your efforts taken and wish you all the best for the further.<br/>-->
<!--      <b>10th April 2024 to 10th July 2024</b>-->

This is to certify that <strong style="font-family: 'Dancing Script',cursive;font-size: 20px; font-weight:700">${this.user.name}</strong>  has successfully completed the <strong style="font-family: 'Dancing Script',cursive;font-size: 20px; font-weight:700">${this.order.orderItem.name}</strong>  - a pre-recorded online course offered by  <strong style="font-family: 'Dancing Script',cursive;font-size: 20px; font-weight:700">Technique Easy Education</strong>.
The student has accessed and completed all required lessons and assessments through our online learning platform.
<br>
<br>
We commend the learner for their dedication and wish them continued success in applying the skills and knowledge gained from this course.

    </p>

    <!-- Footer -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 60px;">
     <div style="text-align: center;">
        <b style="font-size: 16px;">${this.formatYmdToOrdinalLong(this.order.checkoutDate)}</b>
        <div style="width: 120px; height: 1px; background: #000; margin: 4px auto;"></div>
        <p style="margin-top: 4px; font-size: 14px;">Date of Issue</p>
      </div>

      <div style="text-align: center;">
<!--        <p style="font-family: 'Brush Script MT', cursive; font-size: 20px; margin-bottom: 4px;">Swati Sri</p>-->
        <img src="https://ftp.tee.com.bd/upload/images/2-d96c.png?resolution=3125_3125" alt="Tee" style="height: 40px; margin-right: 10px;" />

        <div style="width: 120px; height: 1px; background: #000; margin: 4px auto;"></div>
        <p style="margin-top: 4px; font-size: 14px;">CEO & Founder</p>
      </div>



<!--      <div style="text-align: center;">-->
<!--        <img src="https://upload.wikimedia.org/wikipedia/en/0/02/MSME_Logo.png" alt="MSME" style="height: 60px;" />-->
<!--        <p style="margin-top: 4px; font-size: 12px;">MINISTRY OF MICRO, SMALL & MEDIUM ENTERPRISES</p>-->
<!--      </div>-->
    </div>

  </div>
</body>
    `;


    this.courseService.generatePDF(htmlContent).subscribe((pdfBlob) => {
      const url = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${this.order.orderItem.name}`;
      link.click();
      window.URL.revokeObjectURL(url);
    });
  }


  // component.ts
// "2025-07-16" -> "16th July 2025"
   formatYmdToOrdinalLong(ymd: string): string {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return '';
    const [y, m, d] = ymd.split('-').map(Number);
    const dt = new Date(y, m - 1, d); // local, no TZ shift
    const day = dt.getDate();
    const ord = (n: number) => (n % 10 === 1 && n % 100 !== 11) ? 'st'
      : (n % 10 === 2 && n % 100 !== 12) ? 'nd'
        : (n % 10 === 3 && n % 100 !== 13) ? 'rd' : 'th';
    const month = dt.toLocaleString('en-US', { month: 'long' });
    return `${day}${ord(day)} ${month} ${dt.getFullYear()}`;
  }

// Example:
// formatYmdToOrdinalLong('2025-07-16') // "16th July 2025"


  /**
   * On Destroy
   */
  ngOnDestroy() {
    if (this.subGetData1) {
      this.subGetData1.unsubscribe();
    }
    if (this.subGetData2) {
      this.subGetData2.unsubscribe();
    }
  }
}
