import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CartItem } from 'src/app/common/cart-item';
import { Product } from 'src/app/common/product';
import { CartService } from 'src/app/services/cart.service';
import { ProductService } from 'src/app/services/product.service';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list-grid.component.html',
  styleUrls: ['./product-list.component.css'],
})
export class ProductListComponent implements OnInit {

  products: Product[] = [];
  currentCategoryId: number = 1; // id danh mục
  previousCategoryId: number = 1; // Lưu id danh mục trước đó để ktra danh mục đó có thay đổi hay ko
  searchMode: boolean = false; // xdinh component đang ở chế độ tìm kiếm theo search hay danh mục

  // new properties for pagination
  thePageNumber: number = 1; // now page , gtri có thể thay đổi khi bấm đổi trang trong giao diện web
  thePageSize: number = 5; // số spham mỗi page
  theTotalElements: number = 0; // tổng số spham

  theCategoryName: string='';

  previousKeyword: string = '';


  //inject service gọi hàm lấy dữ liệu
  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private route: ActivatedRoute // lấy tham số id từ URL
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(() => {
      this.listProducts();
    });
  }
  listProducts() {
    this.searchMode = this.route.snapshot.paramMap.has('keyword');

    if (this.searchMode) {
      this.handleSearchProducts();
    } else {
      this.handleListProducts();
    }
  }
  // tìm kiếm sp theo từ khóa
  handleSearchProducts() {
    const theKeyword: string = this.route.snapshot.paramMap.get('keyword')!;

    if (this.previousKeyword != theKeyword) {
      this.thePageNumber = 1;
    }

    this.previousKeyword = theKeyword;

    console.log(`keyword=${theKeyword}, thePageNumber=${this.thePageNumber}`);

    // now search for the products using keyword
    this.productService.searchProductsPaginate(
      this.thePageNumber - 1, 
      this.thePageSize,
      theKeyword).subscribe(this.processResult());
  }

  // lấy dsach spham theo danh mục 
  handleListProducts() {
    const hasCategoryId: boolean = this.route.snapshot.paramMap.has('id');

    if (hasCategoryId) {
      this.currentCategoryId = +this.route.snapshot.paramMap.get('id')!;

      this.theCategoryName = this.route.snapshot.paramMap.get('name')!;
    } else {
      // not category id available ... default to category id 1
      this.currentCategoryId = 2;
      this.theCategoryName = "Coffee Mugs";

    }

    // currentCategoryId khác previousCategoryId (người dùng chuyển sang danh mục khác)

    // => đặt lại thePageNumber = 1 để bắt đầu từ trang đầu tiên.
    // => update previousCategoryId lưu danh mục hiện tại
    if (this.previousCategoryId != this.currentCategoryId) {
      this.thePageNumber = 1;
    }

    this.previousCategoryId = this.currentCategoryId;

    console.log(
      `currentCategoryId=${this.currentCategoryId}, thePageNumber=${this.thePageNumber}`
    );
    // gán dữ liệu trả về vào subscribe và gán vào data
    this.productService
      .getProductListPaginate(
        this.thePageNumber - 1, // bắt đầu từ page 0 trên API
        this.thePageSize, // số lượng spham mỗi trang
        this.currentCategoryId // id danh mục sản phẩm
      )
      .subscribe(this.processResult());
  }

  // thay đổi số spham mỗi page khi bấm vào các mục trong `Page Size` trên giao diện 
  updatePageSize(pageSize: string) {
    this.thePageSize = +pageSize; // chuyển string thành number
    this.thePageNumber = 1;
    this.listProducts();
  }

  processResult() {
    return (data: any) => {
      console.log("okok " + JSON.stringify(data));
       this.products = data._embedded.products; // danh sách sản phẩm
        this.thePageNumber = data.page.number + 1; // số trang hiện tại bắt đầu từ page 1 trên frontend
        this.thePageSize = data.page.size; // số spham mỗi trang
        this.theTotalElements = data.page.totalElements; // tổng số spham
    };
  }
  
  addToCart(theProduct: Product) {
    
      console.log(`OKKK! Adding to cart: ${theProduct.name}, ${theProduct.unitPrice}`);

      // TODO ... do the real work
      const theCartItem = new CartItem(theProduct);

      this.cartService.addToCart(theCartItem);
    }
  }

// khi biến trong typescript thay đổi => tự động cập nhật giao diện `product-list.component.html`.
// ng-bootstrap ko cần gtrị `totalPages` từ API để hiển thị số trang trên giao diện. Thay vào đó, nó sử dụng tổng số phần tử (theTotalElements) và số phần tử mỗi trang (thePageSize) để tự tính toán số trang.
