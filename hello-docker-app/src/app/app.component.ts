import { Component, OnInit } from '@angular/core';
import { ApiService } from './service/api.service';
import { LoggerService } from './service/logger.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  message = '';
  showExtra = false;
  constructor(private api: ApiService, private logger: LoggerService) {
    
  }
updateMessage() {
  console.log('Button clicked');
  this.showExtra = !this.showExtra;
  if (this.showExtra) {
    this.api.getHello().subscribe(res => {
      this.message = res.message;
    });
  }
}

  ngOnInit() {
    console.log('AppComponent initialized');
  }

  logInfo() {
    console.log('User clicked INFO button', { feature: 'demo-button' });
  }

  logError() {
    console.error('User clicked ERROR button', { feature: 'demo-button' });
  }
}
