// app_public/src/app/page-header/page-header.component.ts

import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  templateUrl: './page-header.component.html',
  styleUrls: ['./page-header.component.css']
})
export class PageHeaderComponent implements OnInit {

  @Input() content: any; // 부모로부터 데이터를 받습니다.

  constructor() { }

  ngOnInit(): void {
  }

}