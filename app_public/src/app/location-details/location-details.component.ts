import { Component, OnInit, Input } from '@angular/core';
import { Location } from '../location';
import { Loc8rDataService } from '../loc8r-data.service';
import { AuthenticationService } from '../authentication.service';


@Component({
  selector: 'app-location-details',
  templateUrl: './location-details.component.html',
  styleUrls: ['./location-details.component.css']
})
export class LocationDetailsComponent implements OnInit {

  @Input() location: Location;

  public googleAPIKey: string = 'AIzaSyCaj3Vz2JGxJM7QnsdpD0XSbmZUty9BDVw';
  
  // 실습과제 20-2: 폼 가시성 제어 변수
  public formVisible: boolean = false;
  
  // 실습과제 20-3: 에러 메시지 변수
  public formError: string;

  // 실습과제 20-1: 새 리뷰 데이터 객체
  public newReview = {
    author: '',
    rating: 5,
    reviewText: ''
  };

  // 서비스 주입
  constructor(
    private loc8rDataService: Loc8rDataService, 
    private authenticationService: AuthenticationService
  ) { }
  ngOnInit(): void {
  }

  // 실습과제 20-3: 유효성 검사
  private formIsValid(): boolean {
    if (this.newReview.author && this.newReview.rating && this.newReview.reviewText) {
      return true;
    } else {
      return false;
    }
  }

  // 실습과제 20-4: 폼 제출 및 처리
  public onReviewSubmit(): void {
    this.formError = '';
    if (this.formIsValid()) {
      this.loc8rDataService.addReviewByLocationId(this.location._id, this.newReview)
        .then(review => {
          console.log('Review saved', review);
          let reviews = this.location.reviews.slice(0);
          reviews.unshift(review);
          this.location.reviews = reviews;
          this.resetAndHideReviewForm();
        })
        .catch(error => {
          this.formError = error;
        });
    } else {
      this.formError = 'All fields required, please try again';
    }
  }

  // 실습과제 20-4: 폼 초기화 및 숨기기
  private resetAndHideReviewForm(): void {
    this.formVisible = false;
    this.newReview.author = '';
    this.newReview.rating = 5;
    this.newReview.reviewText = '';
  }

  public isLoggedIn(): boolean {
    return this.authenticationService.isLoggedIn();
  }

  public getUsername(): string {
    const { name } = this.authenticationService.getCurrentUser();
    return name ? name : 'Guest';
  }
  
}