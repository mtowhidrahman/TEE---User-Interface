import {Component, OnInit} from '@angular/core';
import {UserCertificateService} from 'src/app/services/common/user-certificate.service';
import {FilterData} from 'src/app/interfaces/core/filter-data.interface';
import {UserService} from 'src/app/services/common/user.service';

@Component({
  selector: 'app-my-certificate',
  templateUrl: './my-certificate.component.html',
  styleUrls: ['./my-certificate.component.scss']
})
export class MyCertificateComponent implements OnInit {
  certificates: any[] = [];
  certificateCount = 0;
  loading = false;
  error: string | null = null;

  constructor(
    private userCertificateService: UserCertificateService,
    private userService: UserService
  ) {
  }

  ngOnInit(): void {
    // Ensure user session is loaded from storage if available
    this.userService.autoUserLoggedIn();
    this.fetchCertificates();
  }

  fetchCertificates(): void {
    this.loading = true;
    this.error = null;

    const userId = this.userService.getUserId();
    if (!userId) {
      this.loading = false;
      this.error = 'Please log in to view your certificates';
      return;
    }

    // Select fields to reduce payload
    const mSelect = {
      image: 1,
      courseName: 1,
      priority: 1,
      createdAt: 1
    };

    const filterData: FilterData = {
      filter: {user: userId},
      pagination: null,
      select: mSelect,
      sort: {createdAt: -1}
    } as any;

    this.userCertificateService
      .getAllUserCertificates(filterData)
      .subscribe({
        next: (res) => {
          if (res?.success) {
            this.certificates = res.data || [];
            this.certificateCount = res.count || 0;
          } else {
            this.certificates = [];
            this.certificateCount = 0;
          }
          this.loading = false;
        },
        error: (err) => {
          this.error = 'Failed to load certificates';
          this.loading = false;
          console.error('getAllUserCertificates error', err);
        }
      });
  }

  async downloadImage(url: string, filename?: string) {
    try {
      // Map remote host to dev proxy when running locally so fetch is same-origin
      const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
      let effectiveUrl = url;
      if (isLocal) {
        effectiveUrl = effectiveUrl.replace(/^https?:\/\/ftp\.tee\.com\.bd/i, '/ftp');
      }

      // Ensure absolute path
      const absoluteUrl = effectiveUrl.startsWith('http') || effectiveUrl.startsWith('/')
        ? effectiveUrl
        : `${window.location.origin}${effectiveUrl.startsWith('/') ? '' : '/'}${effectiveUrl}`;

      // Build final request URL; avoid cache-bust on proxied requests
      const isProxied = absoluteUrl.startsWith('/');
      const urlWithParams = absoluteUrl;

      const response = await fetch(urlWithParams, {
        method: 'GET',
        mode: isProxied ? 'same-origin' : 'cors',
        credentials: 'same-origin'
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response?.status}`);
      }

      const blob = await response.blob();
      if (!blob || blob.size === 0) throw new Error('Downloaded file is empty');

      // Try to infer extension
      const ct = response.headers.get('Content-Type') || '';
      let ext = '';
      if (ct.includes('jpeg') || ct.includes('jpg')) ext = 'jpg';
      else if (ct.includes('png')) ext = 'png';
      else if (ct.includes('webp')) ext = 'webp';
      else if (ct.includes('gif')) ext = 'gif';
      if (!ext) {
        const m = (url.split('?')[0] || '').match(/\.([a-zA-Z0-9]+)$/);
        if (m) ext = m[1];
      }

      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = filename || `certificate.${ext || 'jpg'}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (e) {
      console.error('Download failed', e);
    }
  }
}
