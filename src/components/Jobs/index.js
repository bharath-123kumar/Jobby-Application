import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {Link} from 'react-router-dom'
import {BsSearch} from 'react-icons/bs'

import Header from '../Header'

const employmentTypesList = [
  {
    label: 'Full Time',
    employmentTypeId: 'FULLTIME',
  },
  {
    label: 'Part Time',
    employmentTypeId: 'PARTTIME',
  },
  {
    label: 'Freelance',
    employmentTypeId: 'FREELANCE',
  },
  {
    label: 'Internship',
    employmentTypeId: 'INTERNSHIP',
  },
]

const salaryRangesList = [
  {
    salaryRangeId: '1000000',
    label: '10 LPA and above',
  },
  {
    salaryRangeId: '2000000',
    label: '20 LPA and above',
  },
  {
    salaryRangeId: '3000000',
    label: '30 LPA and above',
  },
  {
    salaryRangeId: '4000000',
    label: '40 LPA and above',
  },
]

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class Jobs extends Component {
  state = {
    jobsList: [],
    profileDetails: {},
    searchInput: '',
    employmentType: '',
    salaryRange: '',
    apiStatus: apiStatusConstants.initial,
    profileStatus: apiStatusConstants.initial,
  }

  componentDidMount() {
    this.getProfileDetails()
    this.getJobs()
  }

  getFormattedJobData = data => ({
    id: data.id,
    title: data.title,
    rating: data.rating,
    companyLogoUrl: data.company_logo_url,
    location: data.location,
    employmentType: data.employment_type,
    packagePerAnnum: data.package_per_annum,
    jobDescription: data.job_description,
  })

  getProfileDetails = async () => {
    this.setState({
      profileStatus: apiStatusConstants.inProgress,
    })

    const jwtToken = Cookies.get('jwt_token')

    const apiUrl = 'https://apis.ccbp.in/profile'

    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    const response = await fetch(apiUrl, options)

    if (response.ok === true) {
      const data = await response.json()

      const updatedData = {
        name: data.profile_details.name,
        profileImageUrl: data.profile_details.profile_image_url,
        shortBio: data.profile_details.short_bio,
      }

      this.setState({
        profileDetails: updatedData,
        profileStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({
        profileStatus: apiStatusConstants.failure,
      })
    }
  }

  getJobs = async () => {
    this.setState({
      apiStatus: apiStatusConstants.inProgress,
    })

    const {employmentType, salaryRange, searchInput} = this.state

    const jwtToken = Cookies.get('jwt_token')

    const apiUrl = `https://apis.ccbp.in/jobs?employment_type=${employmentType}&minimum_package=${salaryRange}&search=${searchInput}`

    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    const response = await fetch(apiUrl, options)

    if (response.ok === true) {
      const data = await response.json()

      const updatedData = data.jobs.map(eachJob =>
        this.getFormattedJobData(eachJob),
      )

      this.setState({
        jobsList: updatedData,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({
        apiStatus: apiStatusConstants.failure,
      })
    }
  }

  onChangeSearchInput = event => {
    this.setState({
      searchInput: event.target.value,
    })
  }

  onClickSearch = () => {
    this.getJobs()
  }

  onChangeEmploymentType = event => {
    this.setState(
      {
        employmentType: event.target.id,
      },
      this.getJobs,
    )
  }

  onChangeSalaryRange = event => {
    this.setState(
      {
        salaryRange: event.target.id,
      },
      this.getJobs,
    )
  }

  renderProfileSuccessView = () => {
    const {profileDetails} = this.state

    return (
      <div>
        <img
          src={profileDetails.profileImageUrl}
          alt="profile"
        />

        <h1>{profileDetails.name}</h1>

        <p>{profileDetails.shortBio}</p>
      </div>
    )
  }

  renderProfileFailureView = () => (
    <div>
      <button type="button" onClick={this.getProfileDetails}>
        Retry
      </button>
    </div>
  )

  renderProfile = () => {
    const {profileStatus} = this.state

    switch (profileStatus) {
      case apiStatusConstants.success:
        return this.renderProfileSuccessView()

      case apiStatusConstants.failure:
        return this.renderProfileFailureView()

      case apiStatusConstants.inProgress:
        return (
          <div data-testid="loader">
            <Loader type="ThreeDots" height="50" width="50" />
          </div>
        )

      default:
        return null
    }
  }

  renderJobsSuccessView = () => {
    const {jobsList} = this.state

    if (jobsList.length === 0) {
      return (
        <div>
          <img
            src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
            alt="no jobs"
          />

          <h1>No Jobs Found</h1>

          <p>We could not find any jobs. Try other filters.</p>
        </div>
      )
    }

    return (
      <ul>
        {jobsList.map(eachJob => (
          <li key={eachJob.id}>
            <Link to={`/jobs/${eachJob.id}`}>
              <img
                src={eachJob.companyLogoUrl}
                alt="company logo"
              />

              <h1>{eachJob.title}</h1>

              <p>{eachJob.rating}</p>

              <p>{eachJob.location}</p>

              <p>{eachJob.employmentType}</p>

              <p>{eachJob.packagePerAnnum}</p>

              <h1>Description</h1>

              <p>{eachJob.jobDescription}</p>
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  renderJobsFailureView = () => (
    <div>
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
      />

      <h1>Oops! Something Went Wrong</h1>

      <p>We cannot seem to find the page you are looking for.</p>

      <button type="button" onClick={this.getJobs}>
        Retry
      </button>
    </div>
  )

  renderJobs = () => {
    const {apiStatus} = this.state

    switch (apiStatus) {
      case apiStatusConstants.success:
        return this.renderJobsSuccessView()

      case apiStatusConstants.failure:
        return this.renderJobsFailureView()

      case apiStatusConstants.inProgress:
        return (
          <div data-testid="loader">
            <Loader type="ThreeDots" height="50" width="50" />
          </div>
        )

      default:
        return null
    }
  }

  render() {
    const {searchInput} = this.state

    return (
      <>
        <Header />

        <div>
          {this.renderProfile()}

          <h1>Type of Employment</h1>

          <ul>
            {employmentTypesList.map(each => (
              <li key={each.employmentTypeId}>
                <input
                  type="checkbox"
                  id={each.employmentTypeId}
                  onChange={this.onChangeEmploymentType}
                />

                <label htmlFor={each.employmentTypeId}>
                  {each.label}
                </label>
              </li>
            ))}
          </ul>

          <h1>Salary Range</h1>

          <ul>
            {salaryRangesList.map(each => (
              <li key={each.salaryRangeId}>
                <input
                  type="radio"
                  id={each.salaryRangeId}
                  name="salary"
                  onChange={this.onChangeSalaryRange}
                />

                <label htmlFor={each.salaryRangeId}>
                  {each.label}
                </label>
              </li>
            ))}
          </ul>

          <input
            type="search"
            value={searchInput}
            onChange={this.onChangeSearchInput}
          />

          <button
            type="button"
            data-testid="searchButton"
            onClick={this.onClickSearch}
          >
            <BsSearch />
          </button>

          {this.renderJobs()}
        </div>
      </>
    )
  }
}

export default Jobs